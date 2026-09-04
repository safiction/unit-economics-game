import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

RETENTION_DAYS = [0, 15, 30, 60, 90, 120]

CHARTS_DIR = Path(__file__).resolve().parents[1] / 'data' / 'charts'

import argparse

from dataclasses import asdict
from scripts.world.teams import generate_teams
from scripts.world.activity import generate_activity
from scripts.world.payments import generate_payments
from scripts.world.spend import generate_costs
from scripts.presets.baseline import PRESETS
from scripts.metrics.retention import retention_matrix, rolling_retention
from scripts.export import (save_raw, build_curves, build_world, build_truth,
                            save_json, WORLD_JSON_PATH, TRUTH_JSON_PATH)

def teams_to_df(teams):
    df = pd.DataFrame([asdict(team) for team in teams])

    for column in ['registration_date', 'access_granted_date', 'churn_date']:
        df[column] = pd.to_datetime(df[column])

    df['cohort'] = df['registration_date'].dt.to_period('M').astype(str)
    df['lifetime_days'] = (df['churn_date'] - df['access_granted_date']).dt.days

    print('------------ Таблица Teams ----------------')
    print(df.head())

    return df

def print_team_summary(df, preset):
    total_size = len(df)

    no_access = df['access_granted_date'].isna()

    activated = df[~no_access]
    churned = activated[activated["churn_date"].notna()]
 
    print(f"Всего команд: {total_size}  (ожидается {sum(preset['cohorts'].values())})")
 
    print("\nПо когортам:")
    print(df["cohort"].value_counts().sort_index().to_string())
 
    print(
        f"\nБез даты доступа: {no_access.mean():.3f}"
        f"  (ожидается ≈ {preset['inactive_share']})"
    )
 
    loyal_expected = [v["loyal_share"] for v in preset["lifetime"].values()]
    no_churn_share = activated["churn_date"].isna().mean()
    print(
        f"Активированных без оттока: {no_churn_share:.3f}"
        f"  (должно быть заметно больше {min(loyal_expected)}–{max(loyal_expected)}:"
        f" туда же попали те, кто не успел отвалиться до end_date)"
    )
 
    print(f"\nСредний срок жизни у отвалившихся: {churned['lifetime_days'].mean():.1f} дн.")
 
    print("\nПо когортам — доля активированных без оттока (прокси качества когорты):")
    by_cohort = (
        activated.assign(alive=activated["churn_date"].isna())
        .groupby("cohort")["alive"]
        .mean()
        .round(3)
    )
    print(by_cohort.to_string())

def payments_to_df(payments):
    """list[Payment] -> df"""
    df = pd.DataFrame([asdict(payment) for payment in payments])
    df['payment_date'] = pd.to_datetime(df['payment_date'])
    return df


def costs_to_df(costs):
    """list[Cost] -> df"""
    return pd.DataFrame([asdict(cost) for cost in costs])


def print_money_summary(teams_df, payments_df, costs_df, preset):
    """Проверки генератора денег"""
    paying = payments_df['team_id'].nunique()
    revenue = payments_df['amount'].sum()
    marketing = costs_df.loc[costs_df['category'] == 'marketing', 'amount'].sum()

    expected_share = sum(
        preset['region_weights'][region] * plan['paying_share']
        for region, plan in preset['monetization'].items()
    )

    print('\n--- ДЕНЬГИ ---')
    print(f'Платежей: {len(payments_df)}, выручка: {revenue:,.0f} руб.'.replace(',', ' '))
    print(
        f'Платящих команд: {paying} из {len(teams_df)}'
        f'  (доля {paying / len(teams_df):.3f}, ожидается ≈ {expected_share:.3f}'
        f' минус неактивированные)'
    )
    print(f'Средний чек платежа: {payments_df["amount"].mean():,.0f} руб.'.replace(',', ' '))
    print(f'Затраты на привлечение: {marketing:,.0f} руб.'.replace(',', ' '))
    print(f'CAC в среднем: {marketing / len(teams_df):,.0f} руб.'.replace(',', ' '))


def activity_to_df(activities):
    df = pd.DataFrame([asdict(activity) for activity in activities])
    df['activity_date'] = pd.to_datetime(df['activity_date'])
    print('------------ Таблица Teams Activity ----------------')
    print(df.head())
    return df

def print_activity_summary(teams_df, activity_df, preset):
    activated = teams_df[teams_df['access_granted_date'].notna()]
    per_team = activity_df.groupby('team_id').size()

    end = pd.Timestamp(preset['end_date'])
    last_day = activated['churn_date'].fillna(end + pd.Timedelta(days=1))
    observed_days = (last_day - activated['access_granted_date']).dt.days

    sessions_per_week = per_team.sum() / observed_days.sum() * 7
    weekend_share = (activity_df['activity_date'].dt.weekday >= 5).mean()
    wf = preset['weekend_factor']

    print(f"\nВсего заходов: {len(activity_df)}")
    print(
        f"Команд с заходом: {activity_df['team_id'].nunique()}"
        f"  (должно быть {len(activated)})"
    )
    print(
        f"Заходов на команду: медиана {per_team.median():.0f},"
        f" среднее {per_team.mean():.1f}  (должны разойтись)"
    )
    print(
        f"Заходов в неделю: {sessions_per_week:.2f}"
        f"  (задано {preset['sessions_per_week']}, ожидается чуть ниже)"
    )
    print(
        f"Доля заходов в выходные: {weekend_share:.3f}"
        f"  (ожидается ≈ {2 * wf / (5 + 2 * wf):.3f})"
    )

def plot_retention(curve_df, by, title, filename):
    """Рисует и сохраняет график с кривыми среза"""
    CHARTS_DIR.mkdir(parents=True, exist_ok=True)
    path = CHARTS_DIR / filename
 
    fig, ax = plt.subplots(figsize=(8, 5))
 
    for group, chunk in curve_df.groupby(by):
        chunk = chunk.sort_values('day')
        ax.plot(chunk['day'], chunk['rate'], marker='o', label=str(group))
 
    ax.set_title(title)
    ax.set_xlabel('Дней от точки отсчета')
    ax.set_ylabel('Доля удержанных команд')
    ax.set_ylim(0, 1.05)
    ax.grid(alpha=0.25)
    ax.legend(title=by)
 
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)
 
def build_charts(teams_df, activity_df, preset):
    """3 среза одних и тех же данных, 3 файла."""
    print('\n--- ГРАФИКИ ---')
 
    charts = [
        ('cohort', 'access', 'Retention по когортам (от выдачи доступа)',
         'retention_cohorts_access.png'),
        ('cohort', 'registration', 'Retention по когортам (от регистрации)',
         'retention_cohorts_registration.png'),
        ('channel', 'access', 'Retention по каналам привлечения',
         'retention_channels.png'),
    ]
 
    for by, anchor, title, filename in charts:
        curve = rolling_retention(
            teams_df, activity_df, RETENTION_DAYS,
            end_date=preset['end_date'], anchor=anchor, by=by,
        )
        plot_retention(curve, by, title, filename)
 
 
def print_retention_tables(teams_df, activity_df, preset):
    print('\n--- ROLLING RETENTION ---')
 
    for anchor, title in (('access', 'от выдачи доступа'),
                          ('registration', 'от регистрации')):
        curve = rolling_retention(
            teams_df, activity_df, RETENTION_DAYS,
            end_date=preset['end_date'], anchor=anchor,
        )
        print(f'\nТочка отсчета: {title}:')
        print(retention_matrix(curve).round(3).to_string())
 
    print('\nПри отсчете от доступа нулевой день обязан быть 1.0.')

def export_all(teams_df, activity_df, payments_df, costs_df, preset):
    """Сохраняет все, что нужно снаружи: таблицы, ответы, данные для фронта."""
    print('\n--- ЭКСПОРТ ---')

    raw_dir = save_raw(teams_df, activity_df, payments_df, costs_df, preset)
    print(f'сырые таблицы: {raw_dir}')

    curves = build_curves(teams_df, activity_df, preset, RETENTION_DAYS)
    world = build_world(teams_df, activity_df, payments_df, costs_df, curves, preset)
    print(f'для фронтенда: {save_json(world, WORLD_JSON_PATH)}')

    truth = build_truth(teams_df, preset)
    print(f'правда для проверки: {save_json(truth, TRUTH_JSON_PATH)}')

def main():
    parser = argparse.ArgumentParser()

    parser.add_argument('--preset', type=str, default='baseline', help='Пресет со сценарием')
    parser.add_argument('--seed', type=int, help='Задать случайность в данных', default=None)

    args = parser.parse_args()

    preset = dict(PRESETS[args.preset])
    preset['name'] = args.preset

    if args.seed is not None:
        preset['seed'] = args.seed

    # Команды - список из словарей
    teams = generate_teams(preset)
    teams_df = teams_to_df(teams)

    teams_activity = generate_activity(teams_list=teams, preset=preset)
    activity_df = activity_to_df(teams_activity)

    payments_df = payments_to_df(generate_payments(teams, preset))
    costs_df = costs_to_df(generate_costs(preset))

    print_team_summary(teams_df, preset)
    print_activity_summary(teams_df, activity_df, preset)

    print_money_summary(teams_df, payments_df, costs_df, preset)
    print_retention_tables(teams_df, activity_df, preset)
    build_charts(teams_df, activity_df, preset)
    export_all(teams_df, activity_df, payments_df, costs_df, preset)

if __name__ == '__main__':
    main()