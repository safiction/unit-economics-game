import { lifetime, revenue, SERIES_COLORS } from '../data/world'
import { days, rub } from '../format'

export default function LtvBlock() {
  const arpuPerDay = revenue.arpu_per_day

  return (
    <section className="mt-6">
      <div className="rounded-lg border border-slate-200 bg-white p-5 text-center">
        <p className="text-xl font-semibold tracking-tight">
          LTV <span className="text-slate-400">=</span> LT{' '}
          <span className="text-slate-400">×</span> ARPU
          <span className="text-slate-400"> в день</span>
        </p>
        <p className="mt-2 text-sm text-slate-600">
          ARPU в день ={' '}
          <span className="font-semibold text-slate-900 tabular-nums">
            {rub(arpuPerDay)}
          </span>{' '}
          вся выручка, деленная на дни, прожитые командами в сервисе
        </p>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {lifetime.map((item, index) => (
          <div
            key={item.group}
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
              <span className="text-sm text-slate-600">
                Когорта {item.group}
              </span>
            </div>

            <p className="mt-3 text-2xl font-bold tabular-nums tracking-tight">
              {rub(item.lt_days * arpuPerDay)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {days(item.lt_days)} дн. × {rub(arpuPerDay)}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
