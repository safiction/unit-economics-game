import { useState } from 'react'

type Metric = {
  name: string
  answers: string
}

const METRICS: Metric[] = [
  {
    name: 'Retention',
    answers: 'остаются ли команды',
  },
  {
    name: 'LT',
    answers: 'сколько дней живет команда',
  },
  {
    name: 'Paying Share',
    answers: 'скольких доводим до оплаты',
  },
  {
    name: 'ARPPU',
    answers: 'сколько платит платящая команда',
  },
  {
    name: 'ARPU',
    answers: 'сколько приносит привлеченная команда',
  },
  {
    name: 'LTV / CAC',
    answers: 'окупается ли привлечение, масштабируемся ли',
  },
  {
    name: 'CAC',
    answers: 'во сколько обходится привлечение команды',
  },
  {
    name: 'Revenue',
    answers: 'сколько денег пришло',
  },
  {
    name: 'Profit',
    answers: 'сколько денег осталось',
  },
  {
    name: 'MAU',
    answers: 'сколько команд активны',
  },
  {
    name: 'Churn',
    answers: 'сколько команд уходит',
  },
]

const MAX = 3

export default function NorthStarPicker() {
  const [picked, setPicked] = useState<string[]>([])

  function toggle(name: string) {
    setPicked((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : current.length < MAX
          ? [...current, name]
          : current,
    )
  }

  const chosen = METRICS.filter((metric) => picked.includes(metric.name))

  return (
    <section className="mt-6">
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <p className="text-sm font-semibold">
          Что вынести на главный дашборд?? (до 3 метрик)
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {METRICS.map((metric) => {
            const active = picked.includes(metric.name)
            const disabled = !active && picked.length >= MAX

            return (
              <button
                key={metric.name}
                type="button"
                onClick={() => toggle(metric.name)}
                aria-pressed={active}
                disabled={disabled}
                title={metric.answers}
                className={
                  active
                    ? 'rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white'
                    : 'rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-40'
                }
              >
                {metric.name}
              </button>
            )
          })}
        </div>

        {chosen.length > 0 ? (
          <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
            {chosen.map((metric) => (
              <p key={metric.name} className="text-sm leading-relaxed">
                <span className="font-semibold">{metric.name}</span>{' '}
                <span className="text-slate-500">— {metric.answers}.</span>{' '}
              </p>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            Выберите метрики — под ними появится то, что этот выбор говорит
            о целях бизнеса.
          </p>
        )}
      </div>
    </section>
  )
}
