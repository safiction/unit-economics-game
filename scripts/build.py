# Оркестратор для генерации данных: берет генератор

import pandas as pd
import argparse

from dataclasses import asdict
from scripts.world.teams import generate_teams
from scripts.metrics import *
from scripts.presets.baseline import PRESETS

DATE_COLS = ['registration_date', 'access_granted_date', 'churn_date']

def teams_to_df(teams):
    df = pd.DataFrame([asdict(team) for team in teams])

    for column in DATE_COLS:
        df[column] = pd.to_datetime(df[column])

    df['cohort'] = df['registration_date'].dt.to_period('M').astype(str)
    df['lifetime_days'] = (df['churn_date'] - df['access_granted_date']).dt.days

    return df

def print_summary(df, preset):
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


def main():
    parser = argparse.ArgumentParser()

    parser.add_argument('--preset', type=str, default='baseline', help='Пресет со сценарием')
    parser.add_argument('--seed', type=int, help='Задать случайность в данных', default=42)

    args = parser.parse_args()

    preset = dict(PRESETS[args.preset])

    if args.seed is not None:
        preset['seed'] = args.seed

    # Команды - список из словарей
    teams = generate_teams(preset)

    df = teams_to_df(teams)

    print_summary(df, preset)

if __name__ == '__main__':
    main()