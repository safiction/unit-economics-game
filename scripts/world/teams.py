from scripts.models import Team
from datetime import date, timedelta
import calendar

import random
from wonderwords import RandomWord
from faker import Faker

r = RandomWord()
fake = Faker()

regions = ['Ufa', 'Kazan', 'Innopolis', 'Moscow', 'Khabarovsk', 'Irkutsk']
channels = ['sarafannoye radio', 'demo']
teams_cnt = {'2026-01' : 4, '2026-02' : 3, '2026-03' : 4}


def generate_teams():
    id_counter = 0
    teams_per_month = {}

    for month, count in teams_cnt.items():
        teams = []
        year, month_num = map(int, month.split('-'))
        weekday, days_num = calendar.monthrange(year=year, month=month_num)

        for _ in range(count):

            name = r.word(include_parts_of_speech=['nouns'])
            region = random.choice(regions)
            channel = random.choice(channels)
            size = random.randint(1, 7)
            tenant_cnt = random.randint(1,3)
            reg_date = date(year, month_num, 1) + timedelta(days=random.randint(0, days_num-1))
            access_date = reg_date + timedelta(days=random.randint(0, 30))
            churn_date = access_date + timedelta(days=random.randint(0, 60))


            team = Team(id=id_counter, 
                        name=name, 
                        region=region, 
                        channel=channel, 
                        size=size, 
                        tenant_count=tenant_cnt, 
                        registration_date=reg_date,
                        access_granted_date=access_date,
                        churn_date=churn_date
                        )
        
            teams.append(team)
            id_counter+=1
        teams_per_month[month] = teams
    return teams_per_month

