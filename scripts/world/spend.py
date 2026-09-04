"""Генератор затрат fixed и variable.

marketing: деньги на привлечение. Только в месяцы, когда приводили команды.

fixed: зарплаты, хранилище, инфраструктура. Идут каждый месяц независимо от наличия привлеченных команд
"""

from datetime import date

from scripts.models import Cost


def _months_between(first, last):
    """Список ключей месяцев от first до last включительно."""
    months = []
    year, month = first.year, first.month

    while (year, month) <= (last.year, last.month):
        months.append(f'{year:04d}-{month:02d}')
        month += 1
        if month > 12:
            year, month = year + 1, 1

    return months


def generate_costs(preset):
    """Возвращает list[Cost]"""
    acquisition_months = sorted(preset['cohorts'])
    first_month = date(*map(int, acquisition_months[0].split('-')), 1)
    all_months = _months_between(first_month, preset['end_date'])

    costs = []

    for period in acquisition_months:
        for channel, amount in preset['marketing_spend'].items():
            costs.append(
                Cost(
                    period=period,
                    category='marketing',
                    amount=int(amount),
                    channel=channel,
                )
            )

    for period in all_months:
        costs.append(
            Cost(
                period=period,
                category='fixed',
                amount=int(preset['fixed_costs_monthly']),
                channel=None,
            )
        )

    return costs
