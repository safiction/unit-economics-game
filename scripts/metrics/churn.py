def churn(initial_num, end_num):
    """Отток: для подписочных сервисов, сколько пользователей осталось к концу периода"""
    return (initial_num - end_num) / initial_num