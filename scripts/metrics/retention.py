"""Удержание команд.

Функции принимают данные и вопрос: датафреймы, список дней, точку отсчета.
retention получаеся из team_activity

4 вида retention по-разному отвечают на вопрос: "что значит, что команда вернулась"
"""

import pandas as pd

# Минимальный размер знаменателя. На хвосте окна наблюдения в группе
# остаются единицы команд, и доля по ним скачет: у самой поздней когорты
# удержание может «вырасти» просто потому, что до дня N дожили пятеро,
# и четверо из них оказались активными. Такие точки не показываем.
MIN_TEAMS = 30

ANCHORS = {
    'registration': 'registration_date',
    'access': 'access_granted_date',
}


def _anchored(teams_df, activity_df, anchor):
    """Возвращает (команды, заходы в днях от точки отсчета, имя колонки)"""
    if anchor not in ANCHORS:
        raise ValueError(f'anchor должен быть одним из {sorted(ANCHORS)}, а не {anchor!r}')

    anchor_col = ANCHORS[anchor]

    base = teams_df
    if anchor == 'access':
        base = base[base[anchor_col].notna()]
    base = base.copy()

    visits = activity_df.merge(
        base[['id', anchor_col]], left_on='team_id', right_on='id', how='inner'
    )
    visits['day'] = (visits['activity_date'] - visits[anchor_col]).dt.days

    return base, visits, anchor_col


def _eligible(base, anchor_col, day, end_date):
    """Команды, у которых от точки отсчета до end_date прошло > day ."""
    return base[base[anchor_col] + pd.Timedelta(days=day) <= pd.Timestamp(end_date)]


def _collect(base, anchor_col, days, end_date, by, retained_ids):
    """Общий каркас: для каждого дня доля удержанных внутри каждого среза.

    retained_ids(day) отдает множество id команд, которые на этот день
    считаются удержанными.
    """
    rows = []

    for day in days:
        eligible = _eligible(base, anchor_col, day, end_date)
        retained = retained_ids(day)

        for group, chunk in eligible.groupby(by):
            enough = len(chunk) >= MIN_TEAMS
            rows.append({
                by: group,
                'day': day,
                'rate': chunk['id'].isin(retained).mean() if enough else None,
                'teams': len(chunk),
            })

    return pd.DataFrame(rows)


def rolling_retention(teams_df, activity_df, days, end_date,
                      anchor='access', by='cohort'):
    """Доля команд, заходивших в день N или позже.

    Команда удержана, если заходила хотя бы 1 раз за N дней или больше
    """
    base, visits, anchor_col = _anchored(teams_df, activity_df, anchor)
    last_seen = visits.groupby('id')['day'].max()

    def retained(day):
        return set(last_seen[last_seen >= day].index)

    return _collect(base, anchor_col, days, end_date, by, retained)


def classic_retention(teams_df, activity_df, days, end_date,
                      anchor='access', by='cohort'):
    """Доля команд, заходивших в день N, проверяем строго 1 день"""
    base, visits, anchor_col = _anchored(teams_df, activity_df, anchor)

    def retained(day):
        return set(visits.loc[visits['day'] == day, 'id'])

    return _collect(base, anchor_col, days, end_date, by, retained)


def return_retention(teams_df, activity_df, days, end_date,
                     anchor='access', by='cohort'):
    """Доля команд, заходивших хотя бы раз с 1-го по N-й день."""
    base, visits, anchor_col = _anchored(teams_df, activity_df, anchor)

    def retained(day):
        window = visits[(visits['day'] >= 1) & (visits['day'] <= day)]
        return set(window['id'])

    return _collect(base, anchor_col, days, end_date, by, retained)


def bracket_retention(teams_df, activity_df, brackets, end_date,
                      anchor='access', by='cohort'):
    """Доля команд, заходивших хотя бы раз внутри интервала

    brackets: список пар (первый, последний день).
    """
    base, visits, anchor_col = _anchored(teams_df, activity_df, anchor)

    rows = []
    for start, stop in brackets:
        eligible = _eligible(base, anchor_col, stop, end_date)
        window = visits[(visits['day'] >= start) & (visits['day'] <= stop)]
        retained = set(window['id'])

        for group, chunk in eligible.groupby(by):
            enough = len(chunk) >= MIN_TEAMS
            rows.append({
                by: group,
                'bracket': f'{start}–{stop}',
                'rate': chunk['id'].isin(retained).mean() if enough else None,
                'teams': len(chunk),
            })

    return pd.DataFrame(rows)


def retention_matrix(curve_df, by='cohort'):
    """Длинную таблицу — в когортную матрицу: строки срезы, столбцы дни."""
    return curve_df.pivot(index=by, columns='day', values='rate')