import { describe, expect, it } from 'vitest'
import {
  BASE_ORDER,
  DEFAULT_SCENARIO_ID,
  ORDER_SCENARIOS,
  computeOrderStats,
  getScenarioById,
} from '../src/data/scenarios'
import { formatRubles, normalizeUnits, pluralizePositions } from '../src/utils/format'

describe('order data and scenarios', () => {
  it('defaults to partial matching (9 of 10) with exact total 131 786,00 RUB', () => {
    const scenario = getScenarioById(DEFAULT_SCENARIO_ID)
    const stats = computeOrderStats(scenario.items)

    expect(scenario.id).toBe('partial')
    expect(scenario.paymentStatus).toBe('unpaid')
    expect(stats.totalCount).toBe(10)
    expect(stats.matchedCount).toBe(9)
    expect(stats.pendingCount).toBe(1)
    expect(stats.totalKopecks).toBe(BASE_ORDER.totalKopecks)
    expect(stats.totalKopecks).toBe(13178600)
    expect(stats.fastEtaCount).toBe(7)
    expect(stats.slowEtaCount).toBe(2)
  })

  it('verifies every matched line total equals quantity * unitPriceKopecks', () => {
    for (const item of BASE_ORDER.items) {
      if (item.status === 'matched') {
        expect(item.unitPriceKopecks).not.toBeNull()
        expect(item.lineTotalKopecks).toBe(item.quantity * (item.unitPriceKopecks ?? 0))
      } else {
        expect(item.unitPriceKopecks).toBeNull()
        expect(item.lineTotalKopecks).toBeNull()
        expect(item.supplierName).toBeNull()
        expect(item.shippingEta).toBeNull()
      }
    }
  })

  it('keeps triage scenario unpaid with invoice disabled and 2 matched items', () => {
    const triage = getScenarioById('triage')
    const stats = computeOrderStats(triage.items)

    expect(triage.paymentStatus).toBe('unpaid')
    expect(triage.invoiceAvailable).toBe(false)
    expect(stats.matchedCount).toBe(2)
    expect(stats.pendingCount).toBe(8)
  })

  it('marks ready scenario as action required while still unpaid', () => {
    const ready = getScenarioById('ready')
    const stats = computeOrderStats(ready.items)

    expect(ready.paymentStatus).toBe('unpaid')
    expect(ready.actionRequired).toBe(true)
    expect(stats.matchedCount).toBe(10)
    expect(stats.pendingCount).toBe(0)
  })

  it('contains all 5 scenarios in logical progression', () => {
    expect(ORDER_SCENARIOS).toHaveLength(5)
    expect(ORDER_SCENARIOS.map((s) => s.id)).toEqual([
      'triage',
      'partial',
      'ready',
      'paid_packing',
      'shipped',
    ])
  })

  it('counts shipping ETA groups accurately during paid_packing', () => {
    const packing = getScenarioById('paid_packing')
    const stats = computeOrderStats(packing.items)

    expect(packing.paymentStatus).toBe('paid')
    expect(stats.fastEtaCount).toBe(7)
    expect(stats.slowEtaCount).toBe(3)
    expect(stats.pendingCount).toBe(0)
  })
})

describe('format utilities', () => {
  it('never formats null kopecks as zero price', () => {
    expect(formatRubles(null)).toBe('—')
    expect(formatRubles(null, { withSymbol: false })).toBe('—')
  })

  it('formats rubles with tabular non-breaking spacing', () => {
    const formatted = formatRubles(13178600)
    expect(formatted.replace(/\u00A0/g, ' ')).toBe('131 786,00 ₽')
  })

  it('prevents awkward wraps between numbers and units', () => {
    expect(normalizeUnits('Труба 3 м, 8 шт.')).toBe('Труба 3\u00A0м, 8\u00A0шт.')
    expect(normalizeUnits('2-3 рабочих дня')).toBe('2-3\u00A0рабочих дня')
  })

  it('pluralizes Russian position counts correctly', () => {
    expect(pluralizePositions(1)).toBe('1 позиция')
    expect(pluralizePositions(2)).toBe('2 позиции')
    expect(pluralizePositions(7)).toBe('7 позиций')
    expect(pluralizePositions(10)).toBe('10 позиций')
  })
})
