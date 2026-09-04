"""Параметры мира.

Каждый пресет воссоздает разные ситуации бизнеса: слабый retention, маленький lifetime.
build.py генерирует данные, основываясь на параметрах пресета.
"""

from datetime import date

BASELINE = {
    'seed' : 42,

    'end_date' : date(2026, 9, 3),

    'sessions_per_week' : 3.0,

    'weekend_factor' : 0.25,

    'activity_spread' : 0.55,

    # Число зарегистрированных команд по месяцам
    'cohorts' : {
        '2026-01' : 140,
        '2026-02' : 308,
        '2026-03' : 360,
        '2026-04' : 300,
        '2026-05' : 245,
        '2026-06' : 190,
        },

    'region_weights' : {
        'Уфа' : 0.09, 
        'Казань' : 0.2, 
        'Иннополис' : 0.04, 
        'Москва' : 0.42, 
        'Хабаровск' : 0.23, 
        'Иркутск' : 0.02
        },

    'channel_weights' : {
        'Сарафанное радио' : 0.68, 
        'Демо' : 0.32
        },

    'team_size_range' : (1, 7),

    'tenant_cnt_range' : (1,3),

    'inactive_share' : 0.08,

    'access_date_delay' : (1, 14),

    # loyal_share - доля команд, которая остается в сервисе (чтобы retention не ушел в ноль)
    # avg_life_days - средний lifetime нелояльных
    "lifetime": {
        "2026-01": {"loyal_share": 0.30, "avg_life_days": 34},
        "2026-02": {"loyal_share": 0.16, "avg_life_days": 19},
        "2026-03": {"loyal_share": 0.34, "avg_life_days": 45},
        "2026-04": {"loyal_share": 0.27, "avg_life_days": 37},
        "2026-05": {"loyal_share": 0.38, "avg_life_days": 52},
        "2026-06": {"loyal_share": 0.33, "avg_life_days": 44},
    },

    # команды в зависимости от канала живут по-разному, для обоснования стратификации
    'channel_life_factor' : {
        'Сарафанное радио' : 1.22, 
        'Демо' : 0.65
    },

    # Монетизация: подписка списывается раз в месяц, пока команда жива
    'monetization' : {
        'Уфа'       : {'paying_share': 0.55, 'monthly_price': 4_500},
        'Казань'    : {'paying_share': 0.30, 'monthly_price': 9_000},
        'Иннополис' : {'paying_share': 0.60, 'monthly_price': 3_800},
        'Москва'    : {'paying_share': 0.12, 'monthly_price': 34_000},
        'Хабаровск' : {'paying_share': 0.22, 'monthly_price': 11_000},
        'Иркутск'   : {'paying_share': 0.35, 'monthly_price': 7_000},
    },

    # разброс чека вокруг тарифа
    'price_spread' : 0.18,

    # надбавка к тарифу за каждый тенант сверх первого
    'price_per_extra_tenant' : 0.35,

    # Группы плательщиков: мало китов, мальков много
    'payer_tiers' : [
        {'name': 'Кит',     'share': 0.08},
        {'name': 'Дельфин', 'share': 0.22},
        {'name': 'Малёк',   'share': 0.70},
    ],

    # costs
    'marketing_spend' : {
        'Сарафанное радио' : 90_000,
        'Демо' : 640_000,
    },

    'fixed_costs_monthly' : 1_850_000,

        }

PRESETS = {
    "baseline": BASELINE
    }