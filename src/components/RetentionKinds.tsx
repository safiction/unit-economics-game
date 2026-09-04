import type { RetentionKindCard } from '../content/steps'
import BracketChart from './BracketChart'
import RetentionChart from './RetentionChart'

// Четыре определения "команда вернулась" на одних и тех же данных.
export default function RetentionKinds({
  cards,
}: {
  cards: RetentionKindCard[]
}) {
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      {cards.map((card) =>
        card.kind === 'bracket' ? (
          <BracketChart
            key={card.kind}
            title={card.title}
            subtitle={card.definition}
          />
        ) : (
          <RetentionChart
            key={card.kind}
            anchor="access"
            kind={card.kind}
            by="all"
            title={card.title}
            subtitle={card.definition}
            height={220}
          />
        ),
      )}
    </div>
  )
}
