# Повторяющееся удержание: отношение кол-ва вернувшихся на день N к кол-ву зарегистрированных N дней назад
def rolling_retention(registered_num, returned_num):
    return returned_num / registered_num