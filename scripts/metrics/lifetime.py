"""Время жизни команды в сервисе."""

import pandas as pd


def lifetime_from_curve(curve_df, by='cohort'):
    """LT в днях как площадь под кривой удержания, метод трапеций.

    Оценка всегда будет занижена: в сервисе остаются команды, и после отсечки по наблюдаемым дням
    """
    rows = []

    for group, chunk in curve_df.groupby(by):
        chunk = chunk.sort_values('day').dropna(subset=['rate'])

        days = chunk['day'].tolist()
        rates = chunk['rate'].tolist()

        area = 0.0
        for i in range(len(days) - 1):
            width = days[i + 1] - days[i]
            area += (rates[i] + rates[i + 1]) / 2 * width

        rows.append({
            'group': str(group),
            'lt_days': round(area, 1),
            'observed_until': int(days[-1]) if days else 0,
        })

    return rows


def lifetime_by_cutoff(curve_df, cutoffs, by='cohort'):
    """LT при разных критериях "команда считается ушедшей"."""
    rows = []

    for cutoff in cutoffs:
        window = curve_df[curve_df['day'] <= cutoff]

        for item in lifetime_from_curve(window, by=by):
            rows.append({'cutoff': int(cutoff), **item})

    return rows


def naive_lifetime(teams_df, end_date, by='cohort'):
    """Наивная оценка: сколько дней команда в среднем провела в сервисе.

    Для каждой команды читаем дни от выдачи доступа до оттока и усредняем.
    """
    activated = teams_df[teams_df['access_granted_date'].notna()].copy()
    end = pd.Timestamp(end_date)

    last_day = activated['churn_date'].fillna(end + pd.Timedelta(days=1))
    activated['observed_days'] = (
        last_day - activated['access_granted_date']
    ).dt.days
    activated['still_alive'] = activated['churn_date'].isna()

    groups = []
    for group, chunk in activated.groupby(by):
        groups.append({
            'group': str(group),
            'naive_lt_days': round(float(chunk['observed_days'].mean()), 1),
            'alive_share': round(float(chunk['still_alive'].mean()), 4),
            'teams': len(chunk),
        })

    return {
        'overall': round(float(activated['observed_days'].mean()), 1),
        'alive_share': round(float(activated['still_alive'].mean()), 4),
        'teams': len(activated),
        'by_cohort': groups,
    }


# Границы групп для таблицы распределения: до недели, до двух, до месяца и так далее
LIFETIME_BINS = [(1, 7), (8, 14), (15, 30), (31, 60), (61, 90),
                 (91, 120), (121, 180), (181, 10_000)]


def lifetime_distribution(teams_df, end_date, cohort):
    """Сколько команд сколько дней прожило для ручного счета"""
    activated = teams_df[
        (teams_df['access_granted_date'].notna())
        & (teams_df['cohort'] == cohort)
    ].copy()

    end = pd.Timestamp(end_date)
    last_day = activated['churn_date'].fillna(end + pd.Timedelta(days=1))
    activated['observed_days'] = (
        last_day - activated['access_granted_date']
    ).dt.days

    rows = []
    for low, high in LIFETIME_BINS:
        chunk = activated[
            (activated['observed_days'] >= low)
            & (activated['observed_days'] <= high)
        ]
        if chunk.empty:
            continue

        rows.append({
            'range': f'{low}–{high}' if high < 10_000 else f'{low}+',
            'teams': len(chunk),
            'total_days': int(chunk['observed_days'].sum()),
        })

    return {
        'cohort': cohort,
        'rows': rows,
        'teams': len(activated),
        'total_days': int(activated['observed_days'].sum()),
        'naive_lt_days': round(float(activated['observed_days'].mean()), 1),
    }
