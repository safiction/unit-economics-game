from scripts.models import Team
from datetime import date, timedelta
import calendar
import numpy as np

# Список для создания комбинаций названий команд
ADJECTIVES = ["Быстрый", "Тихий", "Северный", "Ржавый", "Медный", "Теплый",
              "Дальний", "Пустой", "Синий", "Острый", "Кривой", "Двойной",
              "Ночной", "Пыльный", "Вечный", "Голодный", "Ленивый", "Странный",
              "Гулкий", "Хрупкий", "Смежный", "Плотный", "Зыбкий", "Крайний"]

NOUNS = ["Пингвин", "Стратег", "Архитектор", "Улей", "Невод", "Атлас", "Гербарий",
         "Копилот", "Клубок", "Лабиринт", "Муравейник", "Перекресток", "Родник",
         "Сундук", "Телескоп", "Фонарь", "Якорь", "Каталог", "Архив", "Питомник",
         "Обоз", "Затвор", "Осколок", "Витраж", "Караван", "Кристалл"]

def _month_bounds(year_month):
    year, month_num = map(int, year_month.split('-'))
    _, days_num = calendar.monthrange(year=year, month=month_num)
    return date(year, month_num, 1), days_num

def _choose_churn_date(rng, access_date, life, life_factor, end_date):
    if rng.random() < life['loyal_share']:
        return None

    scale_life = life['avg_life_days'] * life_factor
    lt_days = max(1, int(round(rng.exponential(scale_life))))
    churn_date = access_date + timedelta(days=lt_days)

    return churn_date if churn_date <= end_date else None

def generate_teams(preset):
    """Функция для создания команд по месяцам с учетом доли неактивных.
    Возвращает список команд по месяцам"""
    id_counter = 0
    teams = []

    rng = np.random.default_rng(preset['seed']+1)
    end_date = preset['end_date']
    regions = list(preset['region_weights'])
    regions_p = list(preset['region_weights'].values())
    channels = list(preset['channel_weights'])
    channels_p = list(preset['channel_weights'].values())

    team_size_low, team_size_high = preset['team_size_range']
    tenant_cnt_low, tenant_cnt_high = preset['tenant_cnt_range']
    access_delay_low, access_delay_high = preset['access_date_delay']


    for month_key, count in preset['cohorts'].items():
        first_day, day_in_month = _month_bounds(month_key)
        life = preset['lifetime'][month_key]

        for _ in range(count):

            name = rng.choice(ADJECTIVES) + ' ' + rng.choice(NOUNS)
            region = str(rng.choice(regions, p=regions_p))
            channel = str(rng.choice(channels, p=channels_p))
            reg_date = first_day + timedelta(days=int(rng.integers(0, day_in_month)))

            if rng.random() < preset['inactive_share']:
                access_date = None
                churn_date = None
            else:
                access_date = reg_date + timedelta(days=int(rng.integers(access_delay_low, access_delay_high+1)))
                churn_date = _choose_churn_date(rng, access_date, life, preset['channel_life_factor'][channel], end_date)

            team = Team(id=id_counter, 
                        name=name, 
                        region=region, 
                        channel=channel, 
                        size=int(rng.integers(team_size_low, team_size_high+1)), 
                        tenant_count=int(rng.integers(tenant_cnt_low, tenant_cnt_high+1)),
                        registration_date=reg_date,
                        access_granted_date=access_date,
                        churn_date=churn_date
                        )
        
            teams.append(team)
            id_counter+=1
    return teams
