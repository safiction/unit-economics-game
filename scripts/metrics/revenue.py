"""Монетизация: сколько приносит команда.

ARPU         - выручка на все команды
ARPPU        - выручка на 1 платящую команду
Paying Share - доля платящих команд

"""

import pandas as pd

NOT_PAYING = 'Не платит'


def revenue_per_team(teams_df, payments_df):
    """Суммарная выручка по командам"""
    revenue = payments_df.groupby('team_id')['amount'].sum().rename('revenue')

    df = teams_df.merge(revenue, left_on='id', right_index=True, how='left')
    df['revenue'] = df['revenue'].fillna(0)
    df['is_paying'] = df['revenue'] > 0

    return df


def with_payer_tier(teams_df, payments_df, preset):
    """Сегментирует команды по размеру трат.

    Границы определяем по доли от числа платящих из пресета (мало китов).
    """
    df = revenue_per_team(teams_df, payments_df)
    df['payer_tier'] = NOT_PAYING

    paying = df[df['is_paying']].sort_values('revenue', ascending=False)
    total_paying = len(paying)

    start = 0
    for tier in preset['payer_tiers']:
        stop = min(total_paying, start + round(total_paying * tier['share']))
        df.loc[paying.index[start:stop], 'payer_tier'] = tier['name']
        start = stop

    if start < total_paying:
        df.loc[paying.index[start:], 'payer_tier'] = preset['payer_tiers'][-1]['name']

    return df


def revenue_summary(teams_df, payments_df, preset, by='all'):
    """ARPU, ARPPU и Paying Share по срезу"""
    df = with_payer_tier(teams_df, payments_df, preset)
    grand_total = float(df['revenue'].sum())

    rows = []
    for group, chunk in df.groupby(by):
        total = float(chunk['revenue'].sum())
        team_count = len(chunk)
        paying_count = int(chunk['is_paying'].sum())

        rows.append({
            'group': str(group),
            'teams': team_count,
            'paying_teams': paying_count,
            'revenue': int(round(total)),
            'arpu': round(total / team_count, 1) if team_count else 0.0,
            'arppu': round(total / paying_count, 1) if paying_count else 0.0,
            'paying_share': round(paying_count / team_count, 4) if team_count else 0.0,
            'revenue_share': round(total / grand_total, 4) if grand_total else 0.0,
        })

    return pd.DataFrame(rows)


def arpu_per_day(teams_df, payments_df, preset):
    """Средняя выручка с команды за день жизни, нужно для вычисления LTV"""
    activated = teams_df[teams_df['access_granted_date'].notna()]
    end = pd.Timestamp(preset['end_date'])

    last_day = activated['churn_date'].fillna(end + pd.Timedelta(days=1))
    observed_days = (last_day - activated['access_granted_date']).dt.days.sum()

    total = float(payments_df['amount'].sum())

    return round(total / observed_days, 2) if observed_days else 0.0


def revenue_timeline_by_tier(teams_df, payments_df, preset):
    """Накопленная выручка по месяцам в разрезе групп плательщиков"""
    tiers = [tier['name'] for tier in preset['payer_tiers']]
    tier_of = with_payer_tier(teams_df, payments_df, preset).set_index('id')[
        'payer_tier'
    ]

    df = payments_df.copy()
    df['tier'] = df['team_id'].map(tier_of)
    df['month'] = pd.to_datetime(df['payment_date']).dt.to_period('M').astype(str)

    monthly = (
        df.pivot_table(index='month', columns='tier', values='amount',
                       aggfunc='sum', fill_value=0)
        .sort_index()
        .cumsum()
    )

    for tier in tiers:
        if tier not in monthly.columns:
            monthly[tier] = 0

    return [
        {'month': month, **{tier: int(row[tier]) for tier in tiers}}
        for month, row in monthly.iterrows()
    ]
