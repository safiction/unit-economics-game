import { revenue, SERIES_COLORS } from '../data/world'
import { percent, rub } from '../format'
import Exercise, { GivenList } from './Exercise'

// 3 метрики монетизации выводятся из 3 чисел
export default function RevenueBreakdown() {
  const all = revenue.all[0]

  const tiles = [
    {
      label: 'ARPPU',
      hint: 'выручка на платящую команду',
      value: rub(all.arppu),
      math: `${all.revenue.toLocaleString('ru-RU')} ÷ ${all.paying_teams}`,
    },
    {
      label: 'Paying Share',
      hint: 'какая доля команд вообще платит',
      value: percent(all.paying_share, 1),
      math: `${all.paying_teams} ÷ ${all.teams}`,
    },
    {
      label: 'ARPU',
      hint: 'выручка на привлеченную команду',
      value: rub(all.arpu),
      math: `${all.revenue.toLocaleString('ru-RU')} ÷ ${all.teams}`,
    },
  ]

  return (
    <Exercise
      given={
        <GivenList
          items={[
            {
              label: 'Выручка за все время',
              value: rub(all.revenue),
            },
            {
              label: 'Платящих команд',
              value: String(all.paying_teams),
              hint: 'заплатили хотя бы раз',
            },
            {
              label: 'Привлечено команд',
              value: String(all.teams),
            },
          ]}
        />
      }
      definitions={[
        {
          term: 'ARPPU — Average Revenue Per Paying User',
          formula: 'ARPPU = Revenue / paying_users',
          text:
            'Сколько в среднем платит платящий.',
        },
        {
          term: 'Paying Share — доля платящих',
          formula: 'Paying Share = paying_users / total_users',
          text:
            'Какую часть привлеченных команд доводим до оплаты.'
        },
        {
          term: 'ARPU — Average Revenue Per User',
          formula: 'ARPU = Revenue / total_users = ARPPU × Paying Share',
          text:
            'Сколько приносит средняя привлеченная команда.',
        },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {tiles.map((tile, index) => (
          <div
            key={tile.label}
            className="rounded-lg border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: SERIES_COLORS[index % SERIES_COLORS.length],
                }}
                aria-hidden="true"
              />
              <span className="text-sm font-medium">{tile.label}</span>
            </div>

            <p className="mt-3 text-2xl font-bold tabular-nums tracking-tight">
              {tile.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{tile.hint}</p>
            <p className="mt-2 font-mono text-xs tabular-nums text-slate-400">
              {tile.math}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5 text-center">
        <p className="text-lg font-semibold tracking-tight">
          ARPU <span className="text-slate-400">=</span> ARPPU{' '}
          <span className="text-slate-400">×</span> Paying Share
        </p>
        <p className="mt-2 font-mono text-sm tabular-nums text-slate-600">
          {rub(all.arpu)} = {rub(all.arppu)} × {percent(all.paying_share, 1)}
        </p>
      </div>
    </Exercise>
  )
}
