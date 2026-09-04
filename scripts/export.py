"""Экспорт сгенерированного мира"""

import json
from pathlib import Path

from scripts.metrics.acquisition import (cac_by_channel, cac_total,
                                         economics_summary)
from scripts.metrics.lifetime import (lifetime_by_cutoff, lifetime_distribution,
                                      lifetime_from_curve, naive_lifetime)
from scripts.metrics.revenue import (arpu_per_day, revenue_summary,
                                     revenue_timeline_by_tier)
from scripts.metrics.retention import (bracket_retention, classic_retention,
                                       retention_matrix, return_retention,
                                       rolling_retention)
from scripts.metrics.usage import monthly_active_teams

ROOT_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT_DIR / 'data'


TRUTH_JSON_PATH = DATA_DIR / 'truth.json'

# Комбинации переключателей
# точка отсчета x вид удержания x срез. Считаем все заранее,
# фронтенд читает готовые метрики.
RETENTION_KINDS = {
    'rolling': rolling_retention,
    'classic': classic_retention,
    'return': return_retention,
}
WORLD_JSON_PATH = ROOT_DIR / 'src' / 'data' / 'world.json'
CURVE_VARIANTS = [
    # Миссия 1: одно определение, разные срезы
    ('access', 'rolling', 'cohort'),
    ('registration', 'rolling', 'cohort'),
    ('access', 'rolling', 'channel'),
    ('access', 'rolling', 'region'),
    # Миссия 2: одни и те же команды, разные определения «вернулась»
    ('access', 'rolling', 'all'),
    ('access', 'classic', 'all'),
    ('access', 'return', 'all'),
]

# Дни для Миссии 2. Нуля здесь нет: в нулевой день заходят все по построению,
# и classic retention на нем был бы тождественной единицей.
KIND_DAYS = [1, 7, 14, 30, 60, 90, 120]

# Непересекающиеся окна для bracket-dependent retention
BRACKETS = [(1, 3), (4, 7), (8, 14), (15, 30), (31, 60), (61, 120)]

# Горизонты отсечения для заметки про аппроксимацию LT:
# после скольких дней тишины считаем команду ушедшей
LT_CUTOFFS = [30, 60, 90, 120]

# Срезы, по которым считаем деньги
REVENUE_SLICES = ['all', 'region', 'channel', 'cohort', 'payer_tier']

# Когорта, на которой показываем ручные расчёты
DEMO_COHORT = '2026-01'

# Служебный срез "все команды одной группой"
ALL_COLUMN = 'all'
ALL_LABEL = 'Все команды'


def save_raw(teams_df, activity_df, payments_df, costs_df, preset):
    """Сохраняет для себя сгенерированные таблицы в data/raw."""
    out_dir = DATA_DIR / 'raw' / f"{preset['name']}_seed{preset['seed']}"
    out_dir.mkdir(parents=True, exist_ok=True)

    teams_df.to_csv(out_dir / 'teams.csv', index=False, encoding='utf-8')
    activity_df.to_csv(out_dir / 'team_activity.csv', index=False, encoding='utf-8')
    payments_df.to_csv(out_dir / 'payments.csv', index=False, encoding='utf-8')
    costs_df.to_csv(out_dir / 'costs.csv', index=False, encoding='utf-8')

    return out_dir


def _to_recharts(curve_df, by):
    """сохраняем в формат для Recharts

    На каждый день 1 запись, внутри нее по одному полю на линию:
    {'day': 15, '2026-01': 0.677, '2026-02': 0.516, '2026-03': 0.755}
    """
    matrix = retention_matrix(curve_df, by=by).T.reset_index().round(4)

    matrix = matrix.astype(object).where(matrix.notna(), None)

    return matrix.to_dict('records')


def build_curves(teams_df, activity_df, preset, days):
    """Считает retention curves для всех комбинаций переключателей.

    Ключ - 'точка_отсчета|вид|срез' (например 'access|rolling|cohort')
    """
    teams_df = teams_df.assign(**{ALL_COLUMN: ALL_LABEL})
    curves = {}

    for anchor, kind, by in CURVE_VARIANTS:
        # Миссию 1 смотрим на редкой сетке, Миссию 2 на частой:
        # у classic retention на редких днях не видно провалов выходных
        grid = days if by != ALL_COLUMN else KIND_DAYS

        curve = RETENTION_KINDS[kind](
            teams_df, activity_df, grid,
            end_date=preset['end_date'], anchor=anchor, by=by,
        )
        curves[f'{anchor}|{kind}|{by}'] = _to_recharts(curve, by)

    return curves


def build_brackets(teams_df, activity_df, preset):
    """Bracket-dependent retention: непересекающиеся окна, одна серия."""
    teams_df = teams_df.assign(**{ALL_COLUMN: ALL_LABEL})

    curve = bracket_retention(
        teams_df, activity_df, BRACKETS,
        end_date=preset['end_date'], anchor='access', by=ALL_COLUMN,
    )

    return [
        {
            'bracket': row.bracket,
            'rate': round(float(row.rate), 4),
            'teams': int(row.teams),
        }
        for row in curve.itertuples()
    ]


def build_lifetime(teams_df, activity_df, preset, days):
    """LT по когортам: площадь под кривой удержания от выдачи доступа."""
    return lifetime_from_curve(_lt_curve(teams_df, activity_df, preset, days),
                               by='cohort')


def build_lifetime_cutoffs(teams_df, activity_df, preset, days):
    """LT при разных горизонтах отсечения — для заметки про аппроксимацию."""
    return lifetime_by_cutoff(_lt_curve(teams_df, activity_df, preset, days),
                              LT_CUTOFFS, by='cohort')


def _lt_curve(teams_df, activity_df, preset, days):
    """Кривая, по площади которой считается LT."""
    return rolling_retention(
        teams_df, activity_df, days,
        end_date=preset['end_date'], anchor='access', by='cohort',
    )


def build_revenue(teams_df, payments_df, preset):
    """ARPU, ARPPU и Paying Share по всем срезам сразу."""
    teams_df = teams_df.assign(**{ALL_COLUMN: ALL_LABEL})
    revenue = {}

    for slice_name in REVENUE_SLICES:
        summary = revenue_summary(teams_df, payments_df, preset, by=slice_name)
        revenue[slice_name] = summary.to_dict('records')

    revenue['arpu_per_day'] = arpu_per_day(teams_df, payments_df, preset)
    revenue['tier_timeline'] = revenue_timeline_by_tier(
        teams_df, payments_df, preset
    )
    revenue['tier_order'] = [tier['name'] for tier in preset['payer_tiers']]

    return revenue


def build_acquisition(teams_df, costs_df):
    """CAC по каналам и в среднем."""
    return {
        'by_channel': cac_by_channel(teams_df, costs_df).to_dict('records'),
        'total': cac_total(teams_df, costs_df),
    }


def build_lifetime_all(teams_df, activity_df, preset, days):
    """LT по всем активированным командам одной группой — для LTV."""
    teams_df = teams_df.assign(**{ALL_COLUMN: ALL_LABEL})
    curve = rolling_retention(
        teams_df, activity_df, days,
        end_date=preset['end_date'], anchor='access', by=ALL_COLUMN,
    )

    return lifetime_from_curve(curve, by=ALL_COLUMN)[0]['lt_days']


def build_world(teams_df, activity_df, payments_df, costs_df, curves, preset):
    """Собирает payload для фронтенда.

    Полный список команд сюда не кладём: это сотни килобайт, из которых
    интерфейсу нужно одно число. Всё, что рисуется на экранах, уже посчитано
    метриками — фронтенд ничего не считает сам.
    """
    days = _days_of(curves)

    return {
        'meta': {
            'preset': preset['name'],
            'seed': preset['seed'],
            'end_date': preset['end_date'].isoformat(),
            'cohorts': preset['cohorts'],
            'teams_total': len(teams_df),
            'teams_activated': int(teams_df['access_granted_date'].notna().sum()),
            'retention_days': days,
        },
        'mau': build_mau(activity_df, preset),
        'curves': curves,
        'brackets': build_brackets(teams_df, activity_df, preset),
        'lifetime': build_lifetime(teams_df, activity_df, preset, days),
        'naive_lifetime': naive_lifetime(teams_df, preset['end_date']),
        'lifetime_distribution': lifetime_distribution(
            teams_df, preset['end_date'], DEMO_COHORT
        ),
        'lifetime_cutoffs': build_lifetime_cutoffs(
            teams_df, activity_df, preset, days
        ),
        'revenue': build_revenue(teams_df, payments_df, preset),
        'acquisition': build_acquisition(teams_df, costs_df),
        'economics': economics_summary(
            teams_df, payments_df, costs_df,
            build_lifetime_all(teams_df, activity_df, preset, days),
            arpu_per_day(teams_df.assign(**{ALL_COLUMN: ALL_LABEL}),
                         payments_df, preset),
        ),
    }


def _days_of(curves):
    """Дни, на которых считались кривые Миссии 1."""
    return [int(point['day']) for point in curves['access|rolling|cohort']]


def build_mau(activity_df, preset):
    """Помесячная аудитория для вводного графика Миссии 1.

    int() обязателен: numpy-числа json.dump сериализовать не умеет.
    """
    mau = monthly_active_teams(activity_df, preset['end_date'])

    return [
        {'month': row.month, 'teams': int(row.teams)}
        for row in mau.itertuples()
    ]


def build_truth(teams_df, preset):
    """Скрытая правда: churn rate и реальный LT.

    Нужна чтобы отличать некорректные ответы от ошибок генератора.
    """
    churned = teams_df[teams_df['churn_date'].notna()]

    return {
        'meta': {'preset': preset['name'], 'seed': preset['seed']},
        'lifetime_days_mean': round(float(churned['lifetime_days'].mean()), 2),
        'lifetime_days_by_cohort': (
            churned.groupby('cohort')['lifetime_days'].mean().round(2).to_dict()
        ),
        'churn_dates': {
            int(row.id): row.churn_date.strftime('%Y-%m-%d')
            for row in churned.itertuples()
        },
    }


def save_json(payload, path):
    """Пишет json в utf-8"""
    path.parent.mkdir(parents=True, exist_ok=True)

    with open(path, 'w', encoding='utf-8') as file:
        json.dump(payload, file, ensure_ascii=False, indent=2)

    return path
