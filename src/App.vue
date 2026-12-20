<script setup lang="ts">
import { computed, ref } from 'vue'
import DemoStateBar from './components/DemoStateBar.vue'
import OrderHeader from './components/OrderHeader.vue'
import StatusPanel from './components/StatusPanel.vue'
import ItemsSection from './components/ItemsSection.vue'
import ItemDrawer from './components/ItemDrawer.vue'
import PayerDrawer from './components/PayerDrawer.vue'
import {
  BASE_ORDER,
  DEFAULT_SCENARIO_ID,
  ORDER_SCENARIOS,
  PIPELINE_STEPS,
  SUPPLIER_INFO,
  computeOrderStats,
  getScenarioById,
} from './data/scenarios'
import type { ItemFilter, OrderItem, ScenarioId } from './types/order'

const activeScenarioId = ref<ScenarioId>(DEFAULT_SCENARIO_ID)
const itemFilter = ref<ItemFilter>('all')
const selectedItemId = ref<number | null>(null)
const payerDrawerOpen = ref(false)
const toastMessage = ref<string | null>(null)
let toastTimer: ReturnType<typeof setTimeout> | null = null

const activeScenario = computed(() => getScenarioById(activeScenarioId.value))
const stats = computed(() => computeOrderStats(activeScenario.value.items))
const selectedItem = computed<OrderItem | null>(() => {
  if (selectedItemId.value === null) return null
  return activeScenario.value.items.find((i) => i.id === selectedItemId.value) ?? null
})

function showToast(message: string) {
  toastMessage.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMessage.value = null
  }, 2600)
}

function handleScenarioChange(id: ScenarioId) {
  activeScenarioId.value = id
  itemFilter.value = 'all'
}

async function handleCopy(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value)
    showToast(label)
  } catch (err) {
    console.warn('Clipboard API unavailable, falling back:', err)
    const textarea = document.createElement('textarea')
    textarea.value = value
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    showToast(copied ? label : 'Не удалось скопировать значение')
  }
}

function handleInvoiceDownload() {
  showToast(`Скачивание счёта ${BASE_ORDER.invoice.filename}`)
}
</script>

<template>
  <div class="min-h-screen flex flex-col bg-canvas text-ink">
    <DemoStateBar
      :scenarios="ORDER_SCENARIOS"
      :active-id="activeScenarioId"
      @select="handleScenarioChange"
    />

    <OrderHeader
      :order="BASE_ORDER"
      :scenario="activeScenario"
      @copy="handleCopy"
      @open-payer="payerDrawerOpen = true"
      @download-invoice="handleInvoiceDownload"
    />

    <main class="flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5">
      <StatusPanel
        :steps="PIPELINE_STEPS"
        :scenario="activeScenario"
        :total-kopecks="stats.totalKopecks"
      />

      <ItemsSection
        :order="BASE_ORDER"
        :scenario="activeScenario"
        :items="activeScenario.items"
        :stats="stats"
        v-model:filter="itemFilter"
        @select-item="(item) => (selectedItemId = item.id)"
        @download-invoice="handleInvoiceDownload"
      />
    </main>

    <footer class="border-t border-border bg-surface mt-4">
      <div class="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-ink-muted">
        <p>
          Учебный прототип кабинета покупателя · Поставщик: {{ SUPPLIER_INFO.name }}. Все реквизиты вымышленные, документ не предназначен для реальной оплаты.
        </p>
        <button
          type="button"
          class="self-start sm:self-auto text-ink-secondary hover:text-accent underline underline-offset-2 cursor-pointer transition-colors duration-150"
          @click="payerDrawerOpen = true"
        >
          Реквизиты
        </button>
      </div>
    </footer>

    <ItemDrawer
      :item="selectedItem"
      @close="selectedItemId = null"
      @copy="handleCopy"
    />

    <PayerDrawer
      :open="payerDrawerOpen"
      :order="BASE_ORDER"
      @close="payerDrawerOpen = false"
      @copy="handleCopy"
    />

    <Transition name="toast">
      <div
        v-if="toastMessage"
        role="status"
        aria-live="polite"
        class="fixed bottom-4 right-4 z-50 rounded bg-ink px-3.5 py-2.5 text-xs font-medium text-white shadow-lg"
      >
        {{ toastMessage }}
      </div>
    </Transition>
  </div>
</template>
