# Оркестратор для генерации данных: берет генератор

import pandas as pd
import matplotlib.pyplot as plt
N=[15, 30, 60, 90, 120]

import argparse

from dataclasses import asdict
from scripts.world.teams import generate_teams
from scripts.world.activity import generate_activity
from scripts.metrics import *
from scripts.presets.baseline import PRESETS

from scripts.metrics.retention import rolling_retention_day_n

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

def calculate_retention(teams_df, activity_df, n):
    rate = []

    for i in n:
        retention = rolling_retention_day_n(teams_df, activity_df, i)
        rate.append(retention)

    return rate

def main():
    parser = argparse.ArgumentParser()

    parser.add_argument('--preset', type=str, default='baseline', help='Пресет со сценарием')
    parser.add_argument('--seed', type=int, help='Задать случайность в данных', default=None)

    args = parser.parse_args()

    preset = dict(PRESETS[args.preset])

    if args.seed is not None:
        preset['seed'] = args.seed

    # Команды - список из словарей
    teams = generate_teams(preset)
    teams_df = teams_to_df(teams)

    teams_activity = generate_activity(teams_list=teams, preset=preset)
    activity_df = activity_to_df(teams_activity)

    print_team_summary(teams_df, preset)
    print_activity_summary(teams_df, activity_df, preset)

    for channel in teams_df['channel'].unique():
        sorted_teams = teams_df[teams_df['channel'] == channel]

        retention = calculate_retention(sorted_teams, activity_df, N)


        plt.figure(figsize=(6,4))
        plt.plot(N, retention)
        plt.title(f'Retention по каналу {channel}')
        plt.xlabel('Дней прошло')
        plt.ylabel('Retention rate')
        plt.show()

if __name__ == '__main__':
    main()