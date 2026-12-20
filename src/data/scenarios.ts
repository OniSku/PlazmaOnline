import rawOrder from './order.json'
import type { OrderData, OrderItem, OrderScenario, PipelineStep, ScenarioId } from '../types/order'

export const BASE_ORDER = rawOrder as OrderData

export const SUPPLIER_INFO = {
  name: 'ООО Учебный поставщик',
  note: 'Вымышленная организация. Банковские реквизиты не указаны: документ учебный.',
}

export const PIPELINE_STEPS: PipelineStep[] = [
  { id: 1, label: 'Принята', shortLabel: 'Принята' },
  { id: 2, label: 'Подбор товаров', shortLabel: 'Подбор' },
  { id: 3, label: 'Счёт готов', shortLabel: 'Счёт' },
  { id: 4, label: 'Комплектация', shortLabel: 'Комплект.' },
  { id: 5, label: 'Отгружено', shortLabel: 'Отгруж.' },
]

function makePending(item: OrderItem): OrderItem {
  return {
    ...item,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
  }
}

/**
 * Учебная мок-оценка для позиции №10, используется только в демо-сценариях
 * «Счёт готов (10/10)», «Оплачено, комплектация» и «Отгружено»,
 * чтобы показать изменение интерфейса при полном подборе.
 */
function withMockedItem10(items: OrderItem[]): OrderItem[] {
  return items.map((item) => {
    if (item.id !== 10) return { ...item }
    const unitPriceKopecks = 148000
    return {
      ...item,
      supplierName: 'Тройник ПВХ редукционный DN160/110, 45° (демо-оценка)',
      supplierSku: 'DEMO-010',
      unitPriceKopecks,
      lineTotalKopecks: unitPriceKopecks * item.quantity,
      shippingEta: '5-7 рабочих дней после оплаты',
      status: 'matched',
      isDemoEstimate: true,
    }
  })
}

export function computeOrderStats(items: OrderItem[]) {
  const totalCount = items.length
  const matchedItems = items.filter((i) => i.status === 'matched')
  const pendingItems = items.filter((i) => i.status === 'pending')
  const totalKopecks = matchedItems.reduce((sum, item) => sum + (item.lineTotalKopecks ?? 0), 0)

  const fastEtaCount = matchedItems.filter((i) => i.shippingEta?.includes('2-3')).length
  const slowEtaCount = matchedItems.filter((i) => i.shippingEta?.includes('5-7')).length
  const shippedCount = matchedItems.filter((i) => i.shippingEta?.toLowerCase().includes('отгруж')).length

  return {
    totalCount,
    matchedCount: matchedItems.length,
    pendingCount: pendingItems.length,
    totalKopecks,
    fastEtaCount,
    slowEtaCount,
    shippedCount,
  }
}

const triageItems: OrderItem[] = BASE_ORDER.items.map((item) =>
  item.id <= 2 ? { ...item } : makePending(item),
)

const partialItems: OrderItem[] = BASE_ORDER.items.map((item) => ({ ...item }))

const readyItems: OrderItem[] = withMockedItem10(BASE_ORDER.items)

const packingItems: OrderItem[] = withMockedItem10(BASE_ORDER.items).map((item) => ({
  ...item,
  shippingEta: item.shippingEta?.startsWith('2-3')
    ? 'Комплектация, готовность 2-3 раб. дня'
    : 'Комплектация, готовность 5-7 раб. дней',
}))

const shippedItems: OrderItem[] = withMockedItem10(BASE_ORDER.items).map((item) => ({
  ...item,
  shippingEta: 'Отгружено со склада поставщика',
}))

export const ORDER_SCENARIOS: OrderScenario[] = [
  {
    id: 'triage',
    tabLabel: 'Разбор заявки (2/10)',
    shortTabLabel: '2/10',
    activeStep: 2,
    stepSubtitle: { 2: '2 из 10' },
    paymentStatus: 'unpaid',
    paymentLabel: 'Счёт не выставлен',
    paymentHint: 'Оплата потребуется после завершения подбора и выставления счёта.',
    actionRequired: false,
    actionSummary: 'Действие с вашей стороны не требуется.',
    currentSummary:
      'Менеджер разбирает заявку: подобраны первые 2 позиции из 10, остальные проверяются у поставщиков.',
    nextStepSummary: 'После подбора позиций подготовим предложение и предварительный или итоговый счёт.',
    invoiceAvailable: false,
    invoiceLabel: 'Счёт формируется',
    invoiceCaption: 'Доступен после оценки позиций',
    totalCaption:
      'Промежуточная сумма по 2 оценённым позициям. 8 позиций ожидают подбора и не учтены в сумме.',
    items: triageItems,
  },
  {
    id: 'partial',
    tabLabel: 'Частичный подбор (9/10)',
    shortTabLabel: '9/10',
    activeStep: 2,
    stepSubtitle: { 2: '9 из 10' },
    paymentStatus: 'unpaid',
    paymentLabel: 'Не оплачен',
    paymentHint: 'Статус оплаты учитывается отдельно от подбора позиций.',
    actionRequired: false,
    actionSummary: 'Действие с вашей стороны пока не требуется.',
    currentSummary:
      'Подобраны 9 позиций и сформирован предварительный счёт DEMO-853933. Позиция №10 (Тройник DN160/110 45°) ожидает подбора.',
    nextStepSummary:
      'После подбора позиции №10 обновим итог и при необходимости перевыставим счёт.',
    invoiceAvailable: true,
    invoiceLabel: 'Скачать счёт PDF',
    invoiceCaption: 'DEMO-853933 • 9 из 10 поз.',
    isDefault: true,
    totalCaption:
      'Предварительная сумма за 9 из 10 подобранных позиций. Поз. №10 не включена в PDF-счёт — итог изменится после её оценки.',
    items: partialItems,
  },
  {
    id: 'ready',
    tabLabel: 'Счёт готов (10/10)',
    shortTabLabel: '10/10',
    activeStep: 3,
    stepSubtitle: { 2: '10 из 10', 3: 'Готов' },
    paymentStatus: 'unpaid',
    paymentLabel: 'Ожидает оплаты',
    paymentHint: 'Демо-пример: позиция №10 оценена условно, чтобы показать финальный вид заявки.',
    actionRequired: true,
    actionSummary: 'Требуется ваше действие: проверьте подбор и оплатите счёт.',
    currentSummary:
      'Все 10 позиций подобраны. Счёт сформирован и готов к согласованию и оплате.',
    nextStepSummary: 'После поступления оплаты заказ сразу перейдёт в комплектацию на складе.',
    invoiceAvailable: true,
    invoiceLabel: 'Скачать счёт PDF',
    invoiceCaption: 'DEMO-853933 • учебный PDF (9 поз.)',
    isDemoMock: true,
    totalCaption:
      'Демо-расчёт за все 10 позиций (поз. №10 добавлена условно). Приложенный учебный PDF содержит исходные 9 позиций.',
    items: readyItems,
  },
  {
    id: 'paid_packing',
    tabLabel: 'Оплачено, комплектация',
    shortTabLabel: 'Оплачено',
    activeStep: 4,
    stepSubtitle: { 4: 'В работе' },
    paymentStatus: 'paid',
    paymentLabel: 'Оплачен',
    paymentHint: 'Оплата получена. Заказ передан на склад для комплектации.',
    actionRequired: false,
    actionSummary: 'Действие с вашей стороны не требуется.',
    currentSummary:
      'Позиции комплектуются в две группы по срокам готовности (2-3 и 5-7 рабочих дней).',
    nextStepSummary: 'После сборки менеджер сообщит дату отгрузки и передаст отгрузочные документы.',
    invoiceAvailable: true,
    invoiceLabel: 'Скачать счёт PDF',
    invoiceCaption: 'DEMO-853933 • оплачен (учебный)',
    isDemoMock: true,
    totalCaption:
      'Итоговая сумма демо-сценария за 10 позиций (поз. №10 добавлена условно для демонстрации этапа).',
    items: packingItems,
  },
  {
    id: 'shipped',
    tabLabel: 'Отгружено',
    shortTabLabel: 'Отгружено',
    activeStep: 5,
    stepSubtitle: { 5: 'Завершено' },
    paymentStatus: 'paid',
    paymentLabel: 'Оплачен',
    paymentHint: 'Заказ полностью оплачен и отгружен со склада поставщика.',
    actionRequired: false,
    actionSummary: 'Действие с вашей стороны не требуется.',
    currentSummary: 'Все 10 позиций собраны и переданы в отгрузку.',
    nextStepSummary: 'При получении сверьте количество мест и наименования по накладной.',
    invoiceAvailable: true,
    invoiceLabel: 'Скачать счёт PDF',
    invoiceCaption: 'DEMO-853933 • архив (учебный)',
    isDemoMock: true,
    totalCaption:
      'Итоговая сумма демо-сценария за 10 позиций (поз. №10 добавлена условно для демонстрации этапа).',
    items: shippedItems,
  },
]

export const DEFAULT_SCENARIO_ID: ScenarioId = 'partial'

export function getScenarioById(id: string): OrderScenario {
  return ORDER_SCENARIOS.find((s) => s.id === id) ?? ORDER_SCENARIOS[1]
}
