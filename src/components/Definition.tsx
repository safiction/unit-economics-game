export type Def = {
  term: string
  formula: string
  text: string
}

// Формальное определение метрики. Показываем после попытки посчитать руками
export default function Definition({ term, formula, text }: Def) {
  return (
    <div className="rounded-r-lg border-l-4 border-slate-900 bg-slate-50 p-4">
      <p className="text-sm font-semibold tracking-tight">{term}</p>
      <p className="mt-2 font-mono text-sm text-slate-700">{formula}</p>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
    </div>
  )
}
