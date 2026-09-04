import { lifetime, SERIES_COLORS } from '../data/world'

export default function LifetimeBlock() {
  const fullHorizon = Math.max(...lifetime.map((item) => item.observed_until))

  return (
    <section className="mt-6">
      <div className="grid gap-4 sm:grid-cols-3">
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

            <p className="mt-3 text-3xl font-bold tabular-nums tracking-tight">
              {item.lt_days.toFixed(1)}
            </p>

            {item.observed_until < fullHorizon ? (
              <p className="mt-3 text-xs font-medium text-amber-700">
                окно {item.observed_until} дней
              </p>
            ) : (
              <p className="mt-3 text-xs text-slate-400">
                оценка по окну в {item.observed_until} дней
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-5">
        <p className="text-center text-xl font-semibold tracking-tight">
          LTV <span className="text-slate-400">=</span> LT{' '}
          <span className="text-slate-400">×</span> ARPU
        </p>
        <p className="mt-3 text-center text-sm text-slate-600">
          сколько денег команда принесет за всю жизнь
          <span className="text-slate-400"> = </span>
          сколько дней живет
          <span className="text-slate-400"> × </span>
          сколько приносит за день
        </p>
      </div>
    </section>
  )
}
