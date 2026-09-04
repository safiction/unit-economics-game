// Подстановки для текстов миссий.
import {
  acquisition,
  curve,
  economics,
  lifetime,
  meta,
  naiveLifetime,
  revenue,
} from './world'
import { days, percent, rub, rubShort } from '../format'

const all = revenue.all[0]
const cohortNames = Object.keys(meta.cohorts)

/** Доля выживших на день N по всем активированным командам */
function rateAtDay(kind: string, day: number) {
  const point = curve('access', kind, 'all').find(
    (item) => Number(item.day) === day,
  )
  const value = point ? Object.entries(point).find(([key]) => key !== 'day') : null

  return typeof value?.[1] === 'number' ? value[1] : 0
}

// LT когорт с разным горизонтом наблюдения сравнивать нельзя, поэтому
// лучшую и худшую ищем только среди тех, кого наблюдали дольше всех.
const fullHorizon = Math.max(...lifetime.map((item) => item.observed_until))
const comparable = lifetime.filter(
  (item) => item.observed_until === fullHorizon,
)
const sortedByLt = [...comparable].sort((a, b) => a.lt_days - b.lt_days)

const cacValues = acquisition.by_channel.map((channel) => channel.cac)
const tiers = revenue.payer_tier
const whale = tiers.find((row) => row.group === revenue.tier_order[0])
const notPaying = tiers.find((row) => row.group === 'Не платит')

export const TOKENS: Record<string, string> = {
  // масштаб мира
  teams: String(meta.teams_total),
  teamsActivated: String(meta.teams_activated),
  cohortCount: String(cohortNames.length),
  firstCohort: cohortNames[0],
  lastCohort: cohortNames[cohortNames.length - 1],
  observedDays: String(fullHorizon),

  // когорты
  bestCohort: sortedByLt[sortedByLt.length - 1]?.group ?? '',
  worstCohort: sortedByLt[0]?.group ?? '',
  bestCohortLt: days(sortedByLt[sortedByLt.length - 1]?.lt_days ?? 0),
  worstCohortLt: days(sortedByLt[0]?.lt_days ?? 0),

  // удержание на 30-й день, три определения
  rolling30: percent(rateAtDay('rolling', 30)),
  classic30: percent(rateAtDay('classic', 30)),
  return30: percent(rateAtDay('return', 30)),

  // время жизни
  naiveLt: days(naiveLifetime.overall),
  naiveAlive: percent(naiveLifetime.alive_share),
  ltDays: days(economics.lt_days),

  // деньги
  revenue: rubShort(all.revenue),
  arpu: rub(all.arpu),
  arppu: rub(all.arppu),
  payingShare: percent(all.paying_share, 1),
  payingTeams: String(all.paying_teams),
  arppuToArpu: (all.arppu / all.arpu).toFixed(1),

  // сегменты
  whaleName: whale?.group ?? '',
  whaleTeams: String(whale?.teams ?? 0),
  whaleTeamsShare: percent((whale?.teams ?? 0) / meta.teams_total, 1),
  whaleRevenueShare: percent(whale?.revenue_share ?? 0),
  notPayingShare: percent((notPaying?.teams ?? 0) / meta.teams_total),

  // экономика привлечения
  cac: rub(economics.cac),
  ltv: rub(economics.ltv),
  ltvCac: economics.ltv_cac.toFixed(2),
  roi: percent(economics.roi),
  contribution: rub(economics.contribution_per_team),
  cacSpread: (Math.max(...cacValues) / Math.min(...cacValues)).toFixed(0),

  // итог
  marketing: rubShort(economics.marketing),
  fixed: rubShort(economics.fixed),
  costsTotal: rubShort(economics.costs_total),
  profitAbs: rubShort(Math.abs(economics.profit)),
}

/** Заменяет {{метки}} в тексте на посчитанные значения. */
export function fill(text: string) {
  return text.replace(/\{\{(\w+)\}\}/g, (match, name: string) =>
    name in TOKENS ? TOKENS[name] : match,
  )
}
