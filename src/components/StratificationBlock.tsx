import { useState } from 'react'
import {
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts'

import { revenue, SERIES_COLORS } from '../data/world'
import { percent, rub } from '../format'
import PayerTiersBlock from './PayerTiersBlock'

type SliceKey = 'region' | 'channel' | 'cohort' | 'payer_tier'

const SLICES: { key: SliceKey; label: string; scatter: boolean }[] = [
  { key: 'region', label: 'Регион', scatter: true },
  { key: 'channel', label: 'Канал привлечения', scatter: true },
  { key: 'cohort', label: 'Когорта', scatter: true },
  { key: 'payer_tier', label: 'Тип плательщика', scatter: false },
]

export default function StratificationBlock() {
  const [slice, setSlice] = useState<SliceKey>('region')

  const active = SLICES.find((item) => item.key === slice)
  const rows = [...revenue[slice]].sort((a, b) => b.revenue - a.revenue)
  const points = rows.filter((row) => row.paying_teams > 0)

  const isTiers = slice === 'payer_tier'

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-slate-600">Разбить команды по:</span>
        {SLICES.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setSlice(item.key)}
            aria-pressed={slice === item.key}
            className={
              slice === item.key
                ? 'rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white'
                : 'rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-slate-400'
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {isTiers ? <PayerTiersBlock /> : null}

      {active?.scatter ? (
        <figure className="mt-4 rounded-lg border border-slate-200 bg-white p-5">
          <figcaption className="text-sm font-semibold text-slate-900">
            Взаимосвязь Paying share и ARPPU
          </figcaption>
          <p className="mt-1 text-xs text-slate-500">
            Размер точки: количество команд
          </p>

          <div className="mt-4">
            <ResponsiveContainer width="100%" height={320}>
              <ScatterChart margin={{ top: 24, right: 28, bottom: 24, left: 8 }}>
                <CartesianGrid stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  dataKey="paying_share"
                  name="Доля платящих"
                  domain={[0, 'dataMax']}
                  tickFormatter={(value: number) => percent(value)}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={{ stroke: '#cbd5e1' }}
                  label={{
                    value: 'Paying share',
                    position: 'insideBottom',
                    offset: -14,
                    fill: '#64748b',
                    fontSize: 12,
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="arppu"
                  name="ARPPU"
                  tickFormatter={(value: number) =>
                    `${Math.round(value / 1000)}т`
                  }
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  label={{
                    value: 'ARPPU',
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#64748b',
                    fontSize: 12,
                  }}
                />
                <ZAxis type="number" dataKey="teams" range={[80, 900]} />
                <Tooltip
                  cursor={{ strokeDasharray: '4 4' }}
                  formatter={(value, name) =>
                    name === 'ARPPU'
                      ? rub(Number(value))
                      : percent(Number(value), 1)
                  }
                />
                <Scatter data={points} isAnimationActive={false}>
                  {points.map((row, index) => (
                    <Cell
                      key={row.group}
                      fill={SERIES_COLORS[index % SERIES_COLORS.length]}
                      fillOpacity={0.55}
                    />
                  ))}
                  <LabelList
                    dataKey="group"
                    position="top"
                    offset={12}
                    style={{ fontSize: 12, fill: '#334155' }}
                  />
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </figure>
      ) : null}

    </section>
  )
}
