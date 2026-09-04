export function rub(value: number) {
  return `${Math.round(value).toLocaleString('ru-RU')} ₽`
}

export function rubShort(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2).replace('.', ',')} млн ₽`
  }
  return rub(value)
}

export function percent(value: number, digits = 0) {
  return `${(value * 100).toFixed(digits).replace('.', ',')}%`
}

export function days(value: number) {
  return `${value.toFixed(1).replace('.', ',')}`
}
