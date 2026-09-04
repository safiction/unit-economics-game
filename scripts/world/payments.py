"""Генератор платежей

Подписка списывается раз в месяц, пока команда жива.
Доля платящих задана по регионам"""

import calendar
from datetime import date, timedelta

import numpy as np

from scripts.models import Payment


def _add_months(day, months):
    """Увеличить дату на месяц"""
    total = day.month - 1 + months
    year = day.year + total // 12
    month = total % 12 + 1
    last_day = calendar.monthrange(year, month)[1]

    return date(year, month, min(day.day, last_day))


def _last_paid_day(team, end_date):
    """Последний день, за который команда могла заплатить"""
    if team.churn_date is None:
        return end_date
    return team.churn_date - timedelta(days=1)


def generate_payments(teams_list, preset):
    """Возвращает list[Payment]: строка на каждое списание"""
    rng = np.random.default_rng(preset['seed'] + 3)

    monetization = preset['monetization']
    spread = preset['price_spread']
    extra_tenant_rate = preset['price_per_extra_tenant']

    payments = []

    for team in teams_list:
        if team.access_granted_date is None:  # команда не активировалась
            continue

        plan = monetization[team.region]

        if rng.random() >= plan['paying_share']:
            continue

        # тариф зависит от числа тенантов: каждый дополнительный добавляет надбавку
        extra_tenants = max(0, team.tenant_count - 1)
        price = plan['monthly_price'] * (1 + extra_tenant_rate * extra_tenants)

        last_day = _last_paid_day(team, preset['end_date'])
        pay_date = team.access_granted_date
        month = 0

        while pay_date <= last_day:
            amount = price * (1 + rng.normal(0.0, spread))
            payments.append(
                Payment(
                    team_id=team.id,
                    payment_date=pay_date,
                    amount=max(0, int(round(amount))),
                )
            )

            month += 1
            pay_date = _add_months(team.access_granted_date, month)

    return payments
