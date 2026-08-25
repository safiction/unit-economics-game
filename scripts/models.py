from dataclasses import dataclass, field
from datetime import date

@dataclass
class Team:
    """Класс зарегистрированной команды. Для сценария стратификации есть признаки для деления"""
    id: int
    name: str
    region: str
    channel: str
    size: int
    tenant_count: int
    registration_date: date
    access_granted_date: date | None
    churn_date: date | None = None

@dataclass
class TeamActivity:
    """Класс записывает активность команды, если она пользовалась сервисом в определенный день"""
    team_id: int
    activity_date: date

@dataclass
class Payment:
    """Класс записывает покупки команд внутри сервиса"""
    team_id: int
    payment_date: date
    amount: int

@dataclass
class Cost:
    """Класс содержит fixed и variable затраты"""
    period: str
    category: str
    amount: int
    channel: str | None = None

@dataclass
class Tenant:
    """Класс зарегистрированных тенантов, привязанных к команде."""
    id: int
    name: str
    team_id: int
    registration_date: date

@dataclass
class Graph:
    """Класс зарегистрированных графов на тенанте. Подготовка к будущим сценариям, в 1 части можно не использовать"""
    id: int
    name: str
    tenant_id: int
    registration_date: date