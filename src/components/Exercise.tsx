import { useState, type ReactNode } from 'react'

import Definition, { type Def } from './Definition'

type Props = {
  /** Вводные: все, чего хватает, чтобы посчитать самому */
  given: ReactNode
  /** Разбор и ответ показываются по кнопке */
  children: ReactNode
  /** Формальные определения, закрепляют новое */
  definitions?: Def[]
  buttonLabel?: string
}

// Единый шаблон для всех метрик:
// что известно → пробуешь посчитать → ответ и определение.
export default function Exercise({
  given,
  children,
  definitions,
  buttonLabel = 'Показать ответ',
}: Props) {
  const [revealed, setRevealed] = useState(false)

  return (
    <section className="mt-6">
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Что известно
        </p>
        <div className="mt-3">{given}</div>
      </div>

      {revealed ? (
        <div className="mt-4 space-y-4">
          {children}

          {definitions?.map((definition) => (
            <Definition key={definition.term} {...definition} />
          ))}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-4 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:border-slate-400"
        >
          {buttonLabel}
        </button>
      )}
    </section>
  )
}

export function GivenList({
  items,
}: {
  items: { label: string; value: string; hint?: string }[]
}) {
  return (
    <dl className="divide-y divide-slate-100">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-wrap items-baseline justify-between gap-x-4 py-2"
        >
          <dt className="text-sm text-slate-600">
            {item.label}
            {item.hint ? (
              <span className="block text-xs text-slate-400">{item.hint}</span>
            ) : null}
          </dt>
          <dd className="text-base font-semibold tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
