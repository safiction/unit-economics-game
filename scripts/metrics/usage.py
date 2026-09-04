""" MAU как наивная оценка сервиса. Без никаких сплитований и стратификаций"""

import pandas as pd


def monthly_active_teams(activity_df, end_date):
    """Число уникальных команд, заходивших хотя бы раз за месяц"""
    df = activity_df.copy()
    df['month'] = df['activity_date'].dt.to_period('M')

    mau = df.groupby('month')['team_id'].nunique().sort_index()

    end = pd.Timestamp(end_date)
    last_month = end.to_period('M')

    if last_month.end_time.date() > end.date():
        mau = mau[mau.index != last_month]

    return pd.DataFrame({'month': mau.index.astype(str), 'teams': mau.values})
