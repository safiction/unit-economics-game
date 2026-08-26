from scripts.models import TeamActivity

from datetime import timedelta
import numpy as np

def generate_activity(teams_list, preset):
    """Функция для создания активности команд.
        Возвращает список TeamActivity..
        churn_date - это первый день, когда команда уже не пользуется сервисом
    """
    activities = []
    
    rng = np.random.default_rng(preset['seed']+2)

    activity_spread = preset['activity_spread']
    weekend_factor = preset['weekend_factor']
    sessions_per_day = preset['sessions_per_week']/7

    for team in teams_list:
        # команда не активировалась и ни разу не зашла
        if team.access_granted_date is None:
            continue

        starting_point = team.access_granted_date

        if team.churn_date is None:
            ending_point = preset['end_date']
        else:
            ending_point = team.churn_date - timedelta(days=1)

        if ending_point < starting_point:
            continue

        n_days = (ending_point - starting_point).days + 1

        days_probs = []

        team_activity_factor = rng.lognormal(mean=0.0, sigma=activity_spread)

        for day_offset in range(n_days):
            current_day = starting_point + timedelta(days=day_offset)

            day_prob = team_activity_factor * sessions_per_day

            if current_day.weekday() >=5:
                day_prob *= weekend_factor

            days_probs.append(min(1.0, day_prob))

        is_active = rng.random(n_days) < np.array(days_probs)
        is_active[0] = True


        for day in range(n_days):
            if is_active[day]:
                team_activity = TeamActivity(team_id=team.id, activity_date=starting_point+timedelta(days=day))
                activities.append(team_activity)

    return activities