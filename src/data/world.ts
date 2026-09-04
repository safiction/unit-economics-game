import raw from './world.json'

export type CurvePoint = Record<string, number | null>
export type MauPoint = { month: string; teams: number }
export type BracketPoint = { bracket: string; rate: number; teams: number }

export type LifetimePoint = {
  group: string
  lt_days: number
  observed_until: number
}

export type LifetimeCutoffPoint = LifetimePoint & { cutoff: number }

export type LifetimeDistribution = {
  cohort: string
  rows: { range: string; teams: number; total_days: number }[]
  teams: number
  total_days: number
  naive_lt_days: number
}

export type NaiveLifetime = {
  overall: number
  alive_share: number
  teams: number
  by_cohort: {
    group: string
    naive_lt_days: number
    alive_share: number
    teams: number
  }[]
}

export type RevenuePoint = {
  group: string
  teams: number
  paying_teams: number
  revenue: number
  arpu: number
  arppu: number
  paying_share: number
  revenue_share: number
}

export type TierTimelinePoint = { month: string } & Record<string, number>

export type Revenue = {
  all: RevenuePoint[]
  region: RevenuePoint[]
  channel: RevenuePoint[]
  cohort: RevenuePoint[]
  payer_tier: RevenuePoint[]
  arpu_per_day: number
  tier_timeline: TierTimelinePoint[]
  tier_order: string[]
}

export type CacPoint = {
  group: string
  spend: number
  teams: number
  cac: number
}

export type Economics = {
  teams: number
  revenue: number
  marketing: number
  fixed: number
  costs_total: number
  profit: number
  lt_days: number
  arpu_per_day: number
  ltv: number
  cac: number
  ltv_cac: number
  roi: number
  contribution_per_team: number
  breakeven_teams: number | null
  naive_cost_per_team: number
}

type World = {
  meta: {
    preset: string
    seed: number
    end_date: string
    cohorts: Record<string, number>
    teams_total: number
    teams_activated: number
    retention_days: number[]
  }
  mau: MauPoint[]
  curves: Record<string, CurvePoint[]>
  brackets: BracketPoint[]
  lifetime: LifetimePoint[]
  naive_lifetime: NaiveLifetime
  lifetime_distribution: LifetimeDistribution
  lifetime_cutoffs: LifetimeCutoffPoint[]
  revenue: Revenue
  acquisition: { by_channel: CacPoint[]; total: number }
  economics: Economics
}

const world = raw as unknown as World

export const meta = world.meta
export const mau = world.mau
export const brackets = world.brackets
export const lifetime = world.lifetime
export const naiveLifetime = world.naive_lifetime
export const lifetimeDistribution = world.lifetime_distribution
export const lifetimeCutoffs = world.lifetime_cutoffs
export const revenue = world.revenue
export const acquisition = world.acquisition
export const economics = world.economics

/** ключ: 'точка_отсчета|вид|срез' */
export function curve(anchor: string, kind: string, by: string): CurvePoint[] {
  return world.curves[`${anchor}|${kind}|${by}`] ?? []
}

/** Имена линий из кривой: все, кроме оси X */
export function seriesOf(points: CurvePoint[]): string[] {
  if (points.length === 0) return []
  return Object.keys(points[0]).filter((key) => key !== 'day')
}

/** Горизонты отсечения, на которых посчитан LT */
export function cutoffs(): number[] {
  return [...new Set(lifetimeCutoffs.map((item) => item.cutoff))].sort(
    (a, b) => a - b,
  )
}

export const SERIES_COLORS = [
  '#DA291C',
  '#921e1b',
  '#536ac8',
  '#000000',
  '#beb3e1',
  '#c9d441',
]
