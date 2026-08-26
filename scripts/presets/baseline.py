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
        '2026-03' : 360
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
        'Демо ЦК RnD' : 0.32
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
    },

    # команды в зависимости от канала живут по-разному, для обоснования стратификации
    'channel_life_factor' : {
        'Сарафанное радио' : 1.22, 
        'Демо ЦК RnD' : 0.65

    }

        }


PRESETS = {
    "baseline": BASELINE
    }