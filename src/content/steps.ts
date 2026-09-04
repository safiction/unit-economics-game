// список экранов по порядку, новые страницы добавляем как объекты тут

import {
  MISSION_FINAL,
  MISSION_FIVE,
  MISSION_SIX,
  MISSION_FOUR,
  MISSION_ONE,
  MISSION_THREE,
  MISSION_TWO,
} from './missions'
import { PRODUCT_PAGE, TITLE_PAGE } from './pages'

export type Def = { term: string; formula: string; text: string }

export type TextStep = {
  kind: 'text'
  id: string
  eyebrow?: string
  title: string
  body: string[]
}

export type RetentionKindCard = {
  kind: 'rolling' | 'classic' | 'return' | 'bracket'
  title: string
  definition: string
}

// Миссия собирается из блоков
// Порядок на экране = порядок в массиве, новый вид блока добавляется веткой в MissionScreen.
export type Block =
  | { type: 'text'; items: string[] }
  | { type: 'task'; text: string }
  | { type: 'mau'; caption?: string }
  | { type: 'retentionKinds'; cards: RetentionKindCard[] }
  | { type: 'retentionSwitch'; by: string }
  | { type: 'naiveLifetime'; cohort: string }
  | { type: 'cutoff'; cohort: string }
  | { type: 'areaMath'; cohort: string }
  | { type: 'ltFormula' }
  | { type: 'lifetime' }
  | { type: 'revenueHeadline' }
  | { type: 'revenueBreakdown' }
  | { type: 'ltv' }
  | { type: 'regionCompare' }
  | { type: 'stratification' }
  | { type: 'cacExercise' }
  | { type: 'unitEconomics' }
  | { type: 'northStar' }
  | { type: 'definition'; items: Def[] }

export type MissionStep = {
  kind: 'mission'
  id: string
  eyebrow?: string
  title: string
  blocks: Block[]
  conclusion: string[]
}

export type Step = TextStep | MissionStep

export const STEPS: Step[] = [
  TITLE_PAGE,
  PRODUCT_PAGE,
  MISSION_ONE,
  MISSION_TWO,
  MISSION_THREE,
  MISSION_FOUR,
  MISSION_FIVE,
  MISSION_SIX,
  MISSION_FINAL,
]
