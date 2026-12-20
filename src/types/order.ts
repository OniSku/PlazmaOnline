export type ItemStatus = 'matched' | 'pending'
export type PaymentStatus = 'unpaid' | 'paid'
export type ScenarioId = 'triage' | 'partial' | 'ready' | 'paid_packing' | 'shipped'
export type ItemFilter = 'all' | 'matched' | 'pending'

export interface OrderPayer {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  isFictional: boolean
  note: string
}

export interface OrderInvoice {
  number: string
  filename: string
  url: string
  isTraining: boolean
  note: string
}

export interface OrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: ItemStatus
  isDemoEstimate?: boolean
}

export interface OrderData {
  number: string
  paymentStatus: PaymentStatus
  processedCount: number
  totalCount: number
  currency: string
  totalKopecks: number
  payer: OrderPayer
  invoice: OrderInvoice
  items: OrderItem[]
  processingNote: string
}

export interface PipelineStep {
  id: number
  label: string
  shortLabel: string
}

export interface OrderScenario {
  id: ScenarioId
  tabLabel: string
  shortTabLabel: string
  activeStep: number
  stepSubtitle: Record<number, string>
  paymentStatus: PaymentStatus
  paymentLabel: string
  paymentHint: string
  actionRequired: boolean
  actionSummary: string
  currentSummary: string
  nextStepSummary: string
  invoiceAvailable: boolean
  invoiceLabel: string
  invoiceCaption: string
  isDefault?: boolean
  isDemoMock?: boolean
  totalCaption: string
  items: OrderItem[]
}
