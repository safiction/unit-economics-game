"""Экономика привлечения.

CAC — сколько стоила одна привлечённая команда. В числителе только
маркетинговые затраты: зарплаты и серверы мы платили бы и без привлечения,
делить их на число команд бессмысленно.

В знаменателе — все привлечённые команды, включая те, что зарегистрировались
и не пришли. Деньги на них потратились ровно так же.
"""

import pandas as pd


def cac_by_channel(teams_df, costs_df):
    """Стоимость привлечения одной команды по каналам."""
    marketing = costs_df[costs_df['category'] == 'marketing']
    spend = marketing.groupby('channel')['amount'].sum()
    acquired = teams_df.groupby('channel').size()

    rows = []
    for channel in sorted(set(spend.index) | set(acquired.index)):
        channel_spend = float(spend.get(channel, 0))
        channel_teams = int(acquired.get(channel, 0))

        rows.append({
            'group': str(channel),
            'spend': int(round(channel_spend)),
            'teams': channel_teams,
            'cac': round(channel_spend / channel_teams, 1) if channel_teams else 0.0,
        })

    return pd.DataFrame(rows)


def cac_total(teams_df, costs_df):
    """Средний CAC по всему привлечению."""
    marketing = costs_df[costs_df['category'] == 'marketing']
    spend = float(marketing['amount'].sum())
    teams = len(teams_df)

    return round(spend / teams, 1) if teams else 0.0




def economics_summary(teams_df, payments_df, costs_df, lt_days, arpu_per_day):
    """Сводка юнит-экономики: во что обошлась команда и сколько принесла.

    Ключевое разделение — переменные затраты против постоянных. В CAC входит
    только маркетинг: он растёт вместе с числом привлечённых команд. Зарплаты
    и серверы мы платили бы и без привлечения, делить их на команды
    бессмысленно — они покрываются объёмом, а не ценой одной сделки.
    """
    revenue = float(payments_df['amount'].sum())
    marketing = float(costs_df.loc[costs_df['category'] == 'marketing', 'amount'].sum())
    fixed = float(costs_df.loc[costs_df['category'] == 'fixed', 'amount'].sum())
    teams = len(teams_df)

    cac = marketing / teams if teams else 0.0
    ltv = lt_days * arpu_per_day
    contribution = ltv - cac

    return {
        'teams': teams,
        'revenue': int(round(revenue)),
        'marketing': int(round(marketing)),
        'fixed': int(round(fixed)),
        'costs_total': int(round(marketing + fixed)),
        'profit': int(round(revenue - marketing - fixed)),

        'lt_days': round(lt_days, 1),
        'arpu_per_day': round(arpu_per_day, 2),
        'ltv': round(ltv, 1),
        'cac': round(cac, 1),
        'ltv_cac': round(ltv / cac, 2) if cac else 0.0,
        'roi': round((ltv - cac) / cac, 4) if cac else 0.0,

        'contribution_per_team': round(contribution, 1),
        'breakeven_teams': int(round(fixed / contribution)) if contribution > 0 else None,

        # если всё свалить в кучу и поделить на команды — типичная ошибка
        'naive_cost_per_team': round((marketing + fixed) / teams, 1) if teams else 0.0,
    }
