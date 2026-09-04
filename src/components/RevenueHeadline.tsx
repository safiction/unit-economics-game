import { revenue } from '../data/world'
import { rub, rubShort } from '../format'

export default function RevenueHeadline() {
  const all = revenue.all[0]

  return (
    <section className="mt-6 grid gap-4 sm:grid-cols-2">
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-600">Выручка за все время</p>
        <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight">
          {rubShort(all.revenue)}
        </p>
        <p className="mt-1 text-xs text-slate-500">{rub(all.revenue)}</p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-600">
          Средний чек платящей команды (ARPPU)
        </p>
        <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight">
          {rub(all.arppu)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {all.paying_teams} платящих команд
        </p>
      </div>
    </section>
  )
}
