import { revenue } from '../data/world'
import { percent, rub } from '../format'
import Exercise from './Exercise'

// Два региона с противоположной механикой
const LEFT = 'Москва'
const RIGHT = 'Уфа'

function find(group: string) {
  return revenue.region.find((row) => row.group === group)
}

export default function RegionCompare() {
  const left = find(LEFT)
  const right = find(RIGHT)
  const all = revenue.all[0]

  if (!left || !right) return null

  const pair = [left, right]

  return (
    <Exercise
      given={
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-4 font-medium">Регион</th>
                <th className="py-2 pr-4 text-right font-medium">Команд</th>
                <th className="py-2 pr-4 text-right font-medium">Платят</th>
                <th className="py-2 text-right font-medium">Выручка</th>
              </tr>
            </thead>
            <tbody>
              {pair.map((row) => (
                <tr key={row.group} className="border-b border-slate-100">
                  <td className="py-2 pr-4">{row.group}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">
                    {row.teams}
                  </td>
                  <td className="py-2 pr-4 text-right tabular-nums">
                    {row.paying_teams}
                  </td>
                  <td className="py-2 text-right tabular-nums">
                    {rub(row.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-slate-500">
            По всем командам: ARPU {rub(all.arpu)}, ARPPU{' '}
            {rub(all.arppu)}, платят {percent(all.paying_share, 1)}.
          </p>
        </div>
      }
      definitions={[
        {
          term: 'Стратификация',
          formula: 'считаем метрику по сегментам',
          text:
            ' ',
        },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {pair.map((row) => (
          <div
            key={row.group}
            className="rounded-lg border border-slate-200 bg-white p-5"
          >
            <p className="text-sm font-semibold">{row.group}</p>

            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-500">Paying share</dt>
                <dd className="font-semibold tabular-nums">
                  {percent(row.paying_share)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-500">ARPPU</dt>
                <dd className="font-semibold tabular-nums">{rub(row.arppu)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-slate-500">ARPU</dt>
                <dd className="font-semibold tabular-nums">{rub(row.arpu)}</dd>
              </div>
            </dl>

            <p className="mt-3 font-mono text-xs tabular-nums text-slate-400">
              {row.revenue.toLocaleString('ru-RU')} ÷ {row.paying_teams} ={' '}
              {Math.round(row.arppu).toLocaleString('ru-RU')}
            </p>
          </div>
        ))}
      </div>
    </Exercise>
  )
}
