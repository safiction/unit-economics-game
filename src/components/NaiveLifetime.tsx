import { lifetimeDistribution as dist, naiveLifetime } from '../data/world'
import Exercise from './Exercise'
import { days, percent } from '../format'

// Таблица для наивного LT
function DistributionTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-300 text-left text-xs uppercase tracking-wide text-slate-500">
            <th className="py-2 pr-4 font-medium">Дней в сервисе</th>
            <th className="py-2 pr-4 text-right font-medium">Команд</th>
            <th className="py-2 text-right font-medium">Всего дней</th>
          </tr>
        </thead>
        <tbody>
          {dist.rows.map((row) => (
            <tr key={row.range} className="border-b border-slate-100">
              <td className="py-2 pr-4 tabular-nums">{row.range}</td>
              <td className="py-2 pr-4 text-right tabular-nums">{row.teams}</td>
              <td className="py-2 text-right tabular-nums">
                {row.total_days.toLocaleString('ru-RU')}
              </td>
            </tr>
          ))}
          <tr className="border-t-2 border-slate-300 font-semibold">
            <td className="py-2 pr-4">Итого</td>
            <td className="py-2 pr-4 text-right tabular-nums">{dist.teams}</td>
            <td className="py-2 text-right tabular-nums">
              {dist.total_days.toLocaleString('ru-RU')}
            </td>
          </tr>
        </tbody>
      </table>

      <p className="mt-3 text-xs text-slate-500">
        Когорта {dist.cohort}, только активированные команды.
      </p>
    </div>
  )
}

export default function NaiveLifetime() {

  return (
    <Exercise
      given={<DistributionTable />}
      definitions={[
        {
          term: 'LT, наивная оценка',
          formula: 'LT = Σ teams_total_days / teams_number',
          text:
            'Средняя длительность наблюдения за командой. Нельзя считать LT так!!',
        },
      ]}
    >
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <p className="font-mono text-sm tabular-nums text-slate-700">
          {dist.total_days.toLocaleString('ru-RU')} дней ÷ {dist.teams} команд ={' '}
          <span className="font-semibold text-slate-900">
            {days(dist.naive_lt_days)} дня
          </span>
        </p>

        <p className="mt-4 text-sm text-slate-600">
          По когортам: {' '}
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {naiveLifetime.by_cohort.map((item) => (
            <div key={item.group} className="rounded-md border border-slate-200 p-3">
              <p className="text-xs text-slate-500">{item.group}</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">
                {days(item.naive_lt_days)}
              </p>
              <p className="text-xs text-slate-500">
                дней · еще живы {percent(item.alive_share)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Exercise>
  )
}
