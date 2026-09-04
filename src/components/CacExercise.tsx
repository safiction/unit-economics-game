import { acquisition, economics } from '../data/world'
import { rub } from '../format'
import Exercise, { GivenList } from './Exercise'

// В CAC идут только переменные затраты. Постоянные показываем во вводных,
// чтобы было видно их масштаб, но в знаменатель они не попадают.
export default function CacExercise() {
  const e = economics

  return (
    <Exercise
      given={
        <GivenList
          items={[
            {
              label: 'Затраты на привлечение (variable costs)',
              value: rub(e.marketing),
              hint: 'менеджеры, рассылки, выставки...',
            },
            {
              label: 'Постоянные расходы (fixed costs)',
              value: rub(e.fixed),
              hint: 'ЗП, хранилище, инфраструктура за весь период',
            },
            {
              label: 'Привлечено команд',
              value: String(e.teams),
            },
          ]}
        />
      }
      definitions={[
        {
          term: 'Variable costs — переменные затраты',
          formula: ' ',
          text:
            'Привлечение, комиссии, оплата за токены модели. Растут с количеством привлеченных команд помесячно',
        },
        {
          term: 'Fixed costs — постоянные затраты',
          formula: '  ',
          text:
            'ЗПшки, ресурсы, модельки. Платим всегда.',
        },
        {
          term: 'CAC — Customer Acquisition Cost',
          formula: 'CAC = variable_costs / new_teams_number',
          text:
            'Сколько стоило привлечь 1 команду. В знаменателе все привлеченные, включая неплатящих',
        },
      ]}
    >
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <p className="text-sm font-semibold">CAC — стоимость привлечения</p>
        <p className="mt-2 font-mono text-sm tabular-nums text-slate-600">
          {e.marketing.toLocaleString('ru-RU')} ÷ {e.teams} ={' '}
          <span className="text-base font-semibold text-slate-900">
            {rub(e.cac)}
          </span>
        </p>

        <div className="mt-4 space-y-2">
          {acquisition.by_channel.map((channel) => (
            <div
              key={channel.group}
              className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-slate-100 pt-2 text-sm"
            >
              <span className="text-slate-600">{channel.group}</span>
              <span className="tabular-nums text-slate-500">
                {channel.spend.toLocaleString('ru-RU')} ÷ {channel.teams} ={' '}
                <span className="font-semibold text-slate-900">
                  {rub(channel.cac)}
                </span>
              </span>
            </div>
          ))}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Средний CAC без разбивки по каналам несет мало смысла
        </p>
      </div>
    </Exercise>
  )
}
