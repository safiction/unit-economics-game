import { useState } from 'react'

import AreaMath from '../components/AreaMath'
import CacExercise from '../components/CacExercise'
import CutoffChart from '../components/CutoffChart'
import Definition from '../components/Definition'
import LifetimeBlock from '../components/LifetimeBlock'
import LtFormula from '../components/LtFormula'
import LtvBlock from '../components/LtvBlock'
import MauChart from '../components/MauChart'
import NaiveLifetime from '../components/NaiveLifetime'
import NorthStarPicker from '../components/NorthStarPicker'
import RetentionChart from '../components/RetentionChart'
import RetentionKinds from '../components/RetentionKinds'
import RevenueBreakdown from '../components/RevenueBreakdown'
import RevenueHeadline from '../components/RevenueHeadline'
import RegionCompare from '../components/RegionCompare'
import StratificationBlock from '../components/StratificationBlock'
import UnitEconomics from '../components/UnitEconomics'
import type { Block, MissionStep } from '../content/steps'
import { fill } from '../data/tokens'

type Anchor = 'registration' | 'access'

const ANCHORS: { value: Anchor; label: string }[] = [
  { value: 'registration', label: 'От регистрации' },
  { value: 'access', label: 'От выдачи доступа' },
]

function Paragraphs({ items }: { items: string[] }) {
  return (
    <div className="mt-6 space-y-4">
      {items.map((paragraph, index) => (
        <p key={index} className="leading-relaxed text-slate-700">
          {fill(paragraph)}
        </p>
      ))}
    </div>
  )
}

function RetentionSwitch({ by }: { by: string }) {
  const [anchor, setAnchor] = useState<Anchor>('registration')

  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-2">
        {ANCHORS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setAnchor(item.value)}
            aria-pressed={anchor === item.value}
            className={
              anchor === item.value
                ? 'rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white'
                : 'rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-400'
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <RetentionChart
          anchor={anchor}
          kind="rolling"
          by={by}
          title="Доля команд, вернувшихся на день N или позже"
          subtitle="Rolling retention"
          caption={
            anchor === 'registration'
              ? `В знаменателе все команды, включая недошедшие после регистрации`
              : 'В знаменателе только команды, дошедшие до выдачи доступа'
          }
        />
      </div>
    </div>
  )
}

function renderBlock(block: Block, index: number) {
  switch (block.type) {
    case 'text':
      return <Paragraphs key={index} items={block.items} />

    case 'task':
      return (
        <p
          key={index}
          className="mt-8 rounded-lg border-l-4 border-red-600 bg-white p-4 font-medium"
        >
          {fill(block.text)}
        </p>
      )

    case 'mau':
      return <MauChart key={index} caption={block.caption} />

    case 'retentionKinds':
      return <RetentionKinds key={index} cards={block.cards} />

    case 'retentionSwitch':
      return <RetentionSwitch key={index} by={block.by} />

    case 'naiveLifetime':
      return <NaiveLifetime key={index} />

    case 'cutoff':
      return <CutoffChart key={index} cohort={block.cohort} />

    case 'areaMath':
      return <AreaMath key={index} cohort={block.cohort} />

    case 'ltFormula':
      return <LtFormula key={index} />

    case 'lifetime':
      return <LifetimeBlock key={index} />

    case 'revenueHeadline':
      return <RevenueHeadline key={index} />

    case 'revenueBreakdown':
      return <RevenueBreakdown key={index} />

    case 'ltv':
      return <LtvBlock key={index} />

    case 'regionCompare':
      return <RegionCompare key={index} />

    case 'stratification':
      return <StratificationBlock key={index} />

    case 'cacExercise':
      return <CacExercise key={index} />

    case 'unitEconomics':
      return <UnitEconomics key={index} />

    case 'northStar':
      return <NorthStarPicker key={index} />

    case 'definition':
      return (
        <div key={index} className="mt-6 space-y-4">
          {block.items.map((item) => (
            <Definition key={item.term} {...item} />
          ))}
        </div>
      )
  }
}

export default function MissionScreen({ step }: { step: MissionStep }) {
  const [showConclusion, setShowConclusion] = useState(false)

  return (
    <article>
      {step.eyebrow ? (
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
          {step.eyebrow}
        </p>
      ) : null}

      <h1 className="mt-2 text-3xl font-bold tracking-tight">{step.title}</h1>

      {step.blocks.map(renderBlock)}

      {showConclusion ? (
        <section className="mt-8 rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Что из этого следует</h2>
          <div className="mt-3 space-y-4">
            {step.conclusion.map((paragraph, index) => (
              <p key={index} className="leading-relaxed text-slate-700">
                {fill(paragraph)}
              </p>
            ))}
          </div>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setShowConclusion(true)}
          className="mt-8 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:border-slate-400"
        >
          Показать вывод
        </button>
      )}
    </article>
  )
}
