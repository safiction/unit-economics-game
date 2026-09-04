import { useEffect, useState } from 'react'

import { STEPS } from './content/steps'
import MissionScreen from './screens/MissionScreen'
import TextScreen from './screens/TextScreen'

// Оболочка: держит номер текущего шага и решает, каким экраном его рисовать. Роутера нет
export default function App() {
  const [step, setStep] = useState(0)
  const current = STEPS[step]

  const isFirst = step === 0
  const isLast = step === STEPS.length - 1

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [step])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-3xl px-6 py-12">
        {current.kind === 'text' ? (
          <TextScreen key={current.id} step={current} />
        ) : (
          <MissionScreen key={current.id} step={current} />
        )}

        <nav className="mt-12 flex items-center justify-between border-t border-slate-200 pt-6">
          <button
            type="button"
            onClick={() => setStep((value) => value - 1)}
            disabled={isFirst}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Назад
          </button>

          <span className="text-sm text-slate-500">
            Шаг {step + 1} из {STEPS.length}
          </span>

          <button
            type="button"
            onClick={() => setStep((value) => value + 1)}
            disabled={isLast}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Дальше
          </button>
        </nav>
      </main>
    </div>
  )
}
