import type { TextStep } from '../content/steps'
import { fill } from '../data/tokens'

export default function TextScreen({ step }: { step: TextStep }) {
  return (
    <article>
      {step.eyebrow ? (
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
          {step.eyebrow}
        </p>
      ) : null}

      <h1 className="mt-2 text-3xl font-bold tracking-tight">{step.title}</h1>

      <div className="mt-6 space-y-4">
        {step.body.map((paragraph, index) => (
          <p key={index} className="leading-relaxed text-slate-700">
            {fill(paragraph)}
          </p>
        ))}
      </div>
    </article>
  )
}
