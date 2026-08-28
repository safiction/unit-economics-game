"""Удержание команд.
 
Функции принимают данные и вопрос: датафреймы, список дней, точку отсчета.
retention считается из журнала активности (activity_df).
 
Извне берем end_date, границу наблюдения.
"""

import pandas as pd

# С какой даты отсчитываем жизнь команды
ANCHORS = {
    'registration': 'registration_date',
    'access': 'access_granted_date',
}

def days_until_last_visit(teams_df, activity_df, anchor='access'):
    """Добавляет к каждой команде дату последнего захода и days_seen.
    days_seen - сколько дней от точки отсчета команда появлялась в сервисе.
    возвращает новый датафрейм.
    """
    anchor_col = ANCHORS[anchor]
 
    last_visit = (activity_df.groupby('team_id')['activity_date'].max().rename('last_visit'))
 
    df = teams_df.merge(last_visit, left_on='id', right_index=True, how='left')
    df['days_seen'] = (df['last_visit'] - df[anchor_col]).dt.days
 
    return df
 
 
def rolling_retention(teams_df, activity_df, days, end_date,
                      anchor='access', by='cohort'):
    """Доля команд, заходивших в день N или позже.
 
    Возвращает таблицу: срез, день, доля, размер знаменателя.
 
    anchor='access'       - считаем только активированные команды.
    anchor='registration' - команды без доступа считаются отвалившимися в нулевой день.
    
    Разница между этими взглядами заметна в Миссии 1.
 
    by: по какому признаку резать: 'cohort', 'channel', 'region'.
 
    В знаменателе только те команды, у которых от точки отсчета до end_date прошло >=N дней.
    """
    df = days_until_last_visit(teams_df, activity_df, anchor)
    anchor_col = ANCHORS[anchor]
    end_date = pd.Timestamp(end_date)
 
    if anchor == 'access':
        df = df[df[anchor_col].notna()]
 
    rows = []
    for day in days:
        eligible = df[df[anchor_col] + pd.Timedelta(days=day) <= end_date]
 
        for group, chunk in eligible.groupby(by):
            rows.append({
                by: group,
                'day': day,
                'rate': (chunk['days_seen'] >= day).mean(),
                'teams': len(chunk),
            })
 
    return pd.DataFrame(rows)
 
 
def retention_matrix(curve_df, by='cohort'):
    """Превращаем таблицу в когортную матрицу: строки срезы, столбцы дни."""
    return curve_df.pivot(index=by, columns='day', values='rate')