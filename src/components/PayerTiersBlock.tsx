import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { revenue } from '../data/world'
import { percent, rub } from '../format'

const NOT_PAYING = 'Не платит'

const TIER_COLORS: Record<string, string> = {
  Кит: '#000000',
  Дельфин: '#beb3e1',
  Малёк: '#DA291C',
  [NOT_PAYING]: '#cbd5e1',
}

function millions(value: number) {
  return `${(value / 1_000_000).toFixed(1).replace('.', ',')} млн`
}

export default function PayerTiersBlock() {
  const order = [...revenue.tier_order, NOT_PAYING]

  const rows = order
    .map((tier) => revenue.payer_tier.find((row) => row.group === tier))
    .filter((row): row is NonNullable<typeof row> => Boolean(row))

  const totalTeams = rows.reduce((sum, row) => sum + row.teams, 0)

  return (
    <div className="mt-4 grid gap-4 md:grid-cols-5">
      <figure className="rounded-lg border border-slate-200 bg-white p-5 md:col-span-2">
        <figcaption className="text-sm font-semibold text-slate-900">
          Из кого состоят команды
        </figcaption>

        <div className="mt-2">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={rows}
                dataKey="teams"
                nameKey="group"
                innerRadius={38}
                outerRadius={78}
                paddingAngle={2}
                stroke="#ffffff"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {rows.map((row) => (
                  <Cell key={row.group} fill={TIER_COLORS[row.group]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [`${value} команд`, 'Команд']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <ul className="mt-3 space-y-1.5">
          {rows.map((row) => (
            <li
              key={row.group}
              className="flex items-baseline justify-between gap-3 text-sm"
            >
              <span className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: TIER_COLORS[row.group] }}
                  aria-hidden="true"
                />
                {row.group}
              </span>
              <span className="tabular-nums text-slate-500">
                {row.teams} · {percent(row.teams / totalTeams)}
              </span>
            </li>
          ))}
        </ul>
      </figure>

      <figure className="rounded-lg border border-slate-200 bg-white p-5 md:col-span-3">
        <figcaption className="text-sm font-semibold text-slate-900">
          Откуда пришли деньги?
        </figcaption>
        <p className="mt-1 text-xs text-slate-500">
          Накопленная выручка по месяцам
        </p>

        <div className="mt-4">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart
              data={revenue.tier_timeline}
              margin={{ top: 8, right: 8, bottom: 4, left: 0 }}
            >
              <CartesianGrid stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
                interval="preserveStartEnd"
              />
              <YAxis
                tickFormatter={millions}
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                width={56}
              />
              <Tooltip formatter={(value) => rub(Number(value))} />
              {revenue.tier_order.map((tier) => (
                <Area
                  key={tier}
                  dataKey={tier}
                  stackId="revenue"
                  stroke={TIER_COLORS[tier]}
                  strokeWidth={1.5}
                  fill={TIER_COLORS[tier]}
                  fillOpacity={0.7}
                  isAnimationActive={false}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </figure>
    </div>
  )
}
