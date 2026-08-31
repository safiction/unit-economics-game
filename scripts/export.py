"""Экспорт сгенерированного мира.

Сырые таблицы нужны для отладки, truth.json для сверки, world.json идет на фронтенд.
в truth лежит churn_date, в world.json она попасть не должна.
"""

import json
from pathlib import Path

from scripts.metrics.retention import retention_matrix, rolling_retention

ROOT_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT_DIR / 'data'

WORLD_JSON_PATH = ROOT_DIR / 'src' / 'data' / 'world.json'
TRUTH_JSON_PATH = DATA_DIR / 'truth.json'

# Колонки, которые видны
TEAM_PUBLIC_COLUMNS = [
    'id', 'name', 'region', 'channel', 'size', 'tenant_count',
    'registration_date', 'access_granted_date', 'cohort',
]

# Комбинации переключателей
# точка отсчета x срез. Считаем все заранее, фронтенд читает готовые метрики.
CURVE_VARIANTS = [
    ('access', 'cohort'),
    ('registration', 'cohort'),
    ('access', 'channel'),
    ('access', 'region'),
]


def save_raw(teams_df, activity_df, preset):
    """Сохраняет для себя сгенерированные таблицы в data/raw."""
    out_dir = DATA_DIR / 'raw' / f"{preset['name']}_seed{preset['seed']}"
    out_dir.mkdir(parents=True, exist_ok=True)

    teams_df.to_csv(out_dir / 'teams.csv', index=False, encoding='utf-8')
    activity_df.to_csv(out_dir / 'team_activity.csv', index=False, encoding='utf-8')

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

    Ключ - 'точка_отсчета|срез' (например 'access|cohort')
    """
    curves = {}

    for anchor, by in CURVE_VARIANTS:
        curve = rolling_retention(
            teams_df, activity_df, days,
            end_date=preset['end_date'], anchor=anchor, by=by,
        )
        curves[f'{anchor}|{by}'] = _to_recharts(curve, by)

    return curves


def build_world(teams_df, curves, preset):
    """Собирает payload для фронтенда."""
    teams = teams_df[TEAM_PUBLIC_COLUMNS].copy()

    for column in ['registration_date', 'access_granted_date']:
        teams[column] = teams[column].dt.strftime('%Y-%m-%d')

    teams = teams.astype(object).where(teams.notna(), None)

    return {
        'meta': {
            'preset': preset['name'],
            'seed': preset['seed'],
            'end_date': preset['end_date'].isoformat(),
            'cohorts': preset['cohorts'],
            'retention_days': sorted({point['day'] for point in next(iter(curves.values()))}),
        },
        'teams': teams.to_dict('records'),
        'curves': curves,
    }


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
