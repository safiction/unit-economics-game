import { economics } from '../data/world'
import { days, percent, rub, rubShort } from '../format'

const COST = '#beb3e1'
const MARGIN = '#DA291C'
const REVENUE = '#DA291C'
const LOSS = '#000000'

function Bar({
  segments,
  max,
}: {
  segments: { label: string; value: number; color: string }[]
  max: number
}) {
  return (
    <div className="flex h-9 w-full overflow-hidden rounded-md bg-slate-100">
      {segments.map((segment) => (
        <div
          key={segment.label}
          className="h-full"
          style={{
            width: `${(segment.value / max) * 100}%`,
            backgroundColor: segment.color,
          }}
          title={`${segment.label}: ${rub(segment.value)}`}
        />
      ))}
    </div>
  )
}

function Swatch({ color, children }: { color: string; children: string }) {
  return (
    <span className="flex items-center gap-2 text-sm text-slate-600">
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
      {children}
    </span>
  )
}

export default function UnitEconomics() {
  const e = economics

  return (
    <section className="mt-6 space-y-4">
      <figure className="rounded-lg border border-slate-200 bg-white p-5">
        <figcaption className="text-sm font-semibold text-slate-900">
          Что принесла и чего стоила 1 команда?
        </figcaption>
        <p className="mt-1 text-xs text-slate-500">
          LT {days(e.lt_days)} дн. × {rub(e.arpu_per_day)} в день ={' '}
          {rub(e.ltv)}
        </p>

        <div className="mt-4">
          <Bar
            max={e.ltv}
            segments={[
              { label: 'CAC', value: e.cac, color: COST },
              {
                label: 'Вклад в покрытие постоянных',
                value: e.contribution_per_team,
                color: MARGIN,
              },
            ]}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          <Swatch color={COST}>{`CAC ${rub(e.cac)}`}</Swatch>
          <Swatch color={MARGIN}>
            {`Остаётся ${rub(e.contribution_per_team)}`}
          </Swatch>
        </div>

        <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-slate-500">LTV / CAC</p>
            <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight">
              {e.ltv_cac.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500">ROI привлечения</p>
            <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight">
              {percent(e.roi)}
            </p>
          </div>
        </div>
      </figure>

      <figure className="rounded-lg border border-slate-200 bg-white p-5">
        <figcaption className="text-sm font-semibold text-slate-900">
          Весь бизнес за период
        </figcaption>

        <div className="mt-4 space-y-3">
          <div>
            <div className="mb-1 flex items-baseline justify-between text-sm">
              <span className="text-slate-600">Выручка</span>
              <span className="font-semibold tabular-nums">
                {rubShort(e.revenue)}
              </span>
            </div>
            <Bar
              max={e.costs_total}
              segments={[
                { label: 'Выручка', value: e.revenue, color: REVENUE },
              ]}
            />
          </div>

          <div>
            <div className="mb-1 flex items-baseline justify-between text-sm">
              <span className="text-slate-600">Затраты</span>
              <span className="font-semibold tabular-nums">
                {rubShort(e.costs_total)}
              </span>
            </div>
            <Bar
              max={e.costs_total}
              segments={[
                { label: 'Привлечение', value: e.marketing, color: COST },
                { label: 'Постоянные', value: e.fixed, color: LOSS },
              ]}
            />
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
              <Swatch color={COST}>
                {`Привлечение (variable costs) ${rubShort(e.marketing)}`}
              </Swatch>
              <Swatch color={LOSS}>{`Постоянные (fixed costs) ${rubShort(e.fixed)}`}</Swatch>
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-500">Profit</p>
          <p
            className="mt-1 text-3xl font-bold tabular-nums tracking-tight"
            style={{ color: e.profit < 0 ? LOSS : REVENUE }}
          >
            {e.profit > 0 ? '+' : '−'}
            {rubShort(Math.abs(e.profit))}
          </p>
        </div>
      </figure>

    </section>
  )
}
