<script setup lang="ts">
import { computed } from 'vue'
import { ChevronRight, FileDown } from 'lucide-vue-next'
import type { ItemFilter, OrderData, OrderItem, OrderScenario } from '../types/order'
import { formatRubles, normalizeUnits, pluralizePositions } from '../utils/format'

const props = defineProps<{
  order: OrderData
  scenario: OrderScenario
  items: OrderItem[]
  filter: ItemFilter
  stats: {
    totalCount: number
    matchedCount: number
    pendingCount: number
    totalKopecks: number
    fastEtaCount: number
    slowEtaCount: number
    shippedCount: number
  }
}>()

const emit = defineEmits<{
  'update:filter': [value: ItemFilter]
  selectItem: [item: OrderItem]
  downloadInvoice: []
}>()

const filteredItems = computed(() => {
  if (props.filter === 'matched') return props.items.filter((i) => i.status === 'matched')
  if (props.filter === 'pending') return props.items.filter((i) => i.status === 'pending')
  return props.items
})

const shippingSummary = computed(() => {
  if (props.scenario.id === 'shipped') {
    return `Все ${pluralizePositions(props.stats.totalCount)} отгружены со склада поставщика.`
  }
  const suffix = props.scenario.id === 'paid_packing' ? 'готовность' : 'после оплаты'
  const parts: string[] = []
  if (props.stats.fastEtaCount > 0) {
    parts.push(`${pluralizePositions(props.stats.fastEtaCount)} — 2-3 раб. дня (${suffix})`)
  }
  if (props.stats.slowEtaCount > 0) {
    parts.push(`${pluralizePositions(props.stats.slowEtaCount)} — 5-7 раб. дней (${suffix})`)
  }
  if (props.stats.pendingCount > 0) {
    parts.push(`${pluralizePositions(props.stats.pendingCount)} — срок уточняется`)
  }
  return parts.length > 0 ? `${parts.join('; ')}.` : 'Сроки уточняются.'
})
</script>

<template>
  <section aria-label="Позиции заявки" class="space-y-3">
    <!-- Shipping summary + Filter bar -->
    <div
      class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between bg-subtle border border-border rounded-md px-4 py-3"
    >
      <p class="text-[13px] leading-snug text-ink-secondary">
        <span class="font-semibold text-ink">Сроки отгрузки:</span>
        {{ shippingSummary }}
      </p>

      <div
        role="tablist"
        aria-label="Фильтр позиций заявки"
        class="inline-flex items-center gap-1 self-start md:self-auto shrink-0"
      >
        <button
          type="button"
          role="tab"
          :aria-selected="filter === 'all'"
          class="min-h-[34px] px-3 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          :class="
            filter === 'all'
              ? 'bg-accent text-white'
              : 'bg-surface text-ink-secondary border border-border hover:text-ink'
          "
          @click="emit('update:filter', 'all')"
        >
          Все ({{ stats.totalCount }})
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="filter === 'matched'"
          class="min-h-[34px] px-3 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          :class="
            filter === 'matched'
              ? 'bg-accent text-white'
              : 'bg-surface text-ink-secondary border border-border hover:text-ink'
          "
          @click="emit('update:filter', 'matched')"
        >
          Подобраны ({{ stats.matchedCount }})
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="filter === 'pending'"
          class="min-h-[34px] px-3 py-1 rounded text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          :class="
            filter === 'pending'
              ? 'bg-accent text-white'
              : 'bg-surface text-ink-secondary border border-border hover:text-ink'
          "
          @click="emit('update:filter', 'pending')"
        >
          Ожидают ({{ stats.pendingCount }})
        </button>
      </div>
    </div>

    <!-- Desktop & Tablet Table -->
    <div class="hidden md:block bg-surface border border-border rounded-md overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left">
          <thead>
            <tr class="bg-[#F6F8FA] border-b border-border text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              <th class="py-3 pl-4 pr-2 w-12 font-mono">№</th>
              <th class="py-3 px-3 min-w-[320px]">Запрос клиента → Предложение поставщика</th>
              <th class="py-3 px-3 text-right whitespace-nowrap w-24">Кол-во</th>
              <th class="py-3 px-3 text-right whitespace-nowrap w-32">Цена, ₽</th>
              <th class="py-3 px-3 text-right whitespace-nowrap w-36">Сумма, ₽</th>
              <th class="py-3 px-3 whitespace-nowrap w-48">Срок отгрузки</th>
              <th class="py-3 pl-3 pr-4 text-right whitespace-nowrap w-36">Статус</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-border text-[14px]">
            <tr
              v-for="item in filteredItems"
              :key="item.id"
              tabindex="0"
              class="group transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-accent"
              :class="
                item.status === 'pending'
                  ? 'bg-pending-bg/70 hover:bg-pending-bg border-l-[3px] border-l-pending-accent'
                  : 'hover:bg-[#F7F9FB]'
              "
              @click="emit('selectItem', item)"
              @keydown.enter.prevent="emit('selectItem', item)"
              @keydown.space.prevent="emit('selectItem', item)"
            >
              <td
                class="py-3.5 pl-4 pr-2 font-mono text-xs tabular-nums align-top"
                :class="item.status === 'pending' ? 'text-pending-text font-semibold pl-[13px]' : 'text-ink-muted'"
              >
                {{ item.id }}
              </td>

              <td class="py-3.5 px-3 align-top">
                <div class="text-xs text-ink-muted leading-snug">
                  <span class="font-medium">Запрос:</span>
                  {{ normalizeUnits(item.clientName) }}
                </div>

                <div v-if="item.status === 'matched'" class="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span class="font-medium text-ink leading-snug">
                    {{ normalizeUnits(item.supplierName ?? '') }}
                  </span>
                  <span
                    v-if="item.supplierSku"
                    class="font-mono text-[11px] text-ink-muted bg-subtle px-1.5 py-0.5 rounded whitespace-nowrap"
                  >
                    {{ item.supplierSku }}
                  </span>
                </div>

                <div v-else class="mt-1 text-[13px] font-medium text-pending-text leading-snug">
                  Менеджер подбирает подходящий товар поставщика
                </div>
              </td>

              <td class="py-3.5 px-3 text-right font-mono text-[13px] tabular-nums whitespace-nowrap align-top text-ink">
                {{ item.quantity }}&nbsp;{{ item.unit }}
              </td>

              <td
                class="py-3.5 px-3 text-right font-mono text-[13px] tabular-nums whitespace-nowrap align-top"
                :class="item.status === 'pending' ? 'text-ink-muted' : 'text-ink'"
              >
                {{ formatRubles(item.unitPriceKopecks, { withSymbol: false }) }}
              </td>

              <td
                class="py-3.5 px-3 text-right font-mono text-[13px] tabular-nums whitespace-nowrap align-top"
                :class="item.status === 'pending' ? 'text-ink-muted font-normal' : 'text-ink font-semibold'"
              >
                {{ formatRubles(item.lineTotalKopecks, { withSymbol: false }) }}
              </td>

              <td
                class="py-3.5 px-3 text-[13px] align-top leading-snug"
                :class="item.status === 'pending' ? 'text-pending-text font-medium' : 'text-ink-secondary'"
              >
                {{ item.shippingEta ? normalizeUnits(item.shippingEta) : 'Уточняется' }}
              </td>

              <td class="py-3.5 pl-3 pr-4 text-right align-top whitespace-nowrap">
                <div class="inline-flex items-center justify-end gap-1.5">
                  <span
                    class="inline-flex items-center rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap"
                    :class="
                      item.status === 'pending'
                        ? 'bg-pending-bg text-pending-text border border-pending-border'
                        : 'bg-matched-bg text-matched-text border border-matched-border'
                    "
                  >
                    {{ item.status === 'pending' ? 'Ожидает подбора' : 'Подобрана' }}
                  </span>
                  <ChevronRight
                    class="h-4 w-4 text-ink-muted/60 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150"
                    :stroke-width="1.75"
                  />
                </div>
              </td>
            </tr>

            <tr v-if="filteredItems.length === 0">
              <td colspan="7" class="py-10 px-4 text-center text-sm text-ink-secondary">
                В этом фильтре нет позиций. Переключите фильтр на «Все ({{ stats.totalCount }})».
              </td>
            </tr>
          </tbody>

          <tfoot>
            <tr class="bg-[#F6F8FA] border-t border-border">
              <td colspan="4" class="py-4 pl-4 pr-3 align-middle">
                <div class="text-sm font-semibold text-ink">
                  Итого по оценённым позициям ({{ stats.matchedCount }} из {{ stats.totalCount }})
                </div>
                <p class="mt-0.5 text-xs text-ink-secondary">
                  Учебная сумма; отдельное начисление НДС не предусмотрено.
                  <span v-if="stats.pendingCount > 0">
                    Неоценённые позиции ({{ stats.pendingCount }}) не включены в расчёт и в PDF-счёт {{ order.invoice.number }}.
                  </span>
                </p>
              </td>
              <td class="py-4 px-3 text-right align-middle whitespace-nowrap">
                <span class="font-mono text-lg font-semibold text-ink tabular-nums">
                  {{ formatRubles(stats.totalKopecks) }}
                </span>
              </td>
              <td colspan="2" class="py-4 pl-3 pr-4 text-right align-middle whitespace-nowrap">
                <a
                  v-if="scenario.invoiceAvailable"
                  :href="order.invoice.url"
                  :download="order.invoice.filename"
                  class="inline-flex min-h-[38px] items-center gap-2 rounded bg-surface border border-border-strong px-3.5 py-1.5 text-xs font-medium text-ink hover:border-accent hover:text-accent transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  @click="emit('downloadInvoice')"
                >
                  <FileDown class="h-3.5 w-3.5" :stroke-width="1.75" />
                  Скачать {{ order.invoice.number }}.pdf
                </a>
                <span v-else class="text-xs text-ink-muted">Счёт ещё формируется</span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>

    <!-- Mobile Cards (< md) -->
    <div class="md:hidden bg-surface border border-border rounded-md overflow-hidden divide-y divide-border">
      <button
        v-for="item in filteredItems"
        :key="item.id"
        type="button"
        class="w-full text-left px-4 py-3.5 transition-colors duration-150 active:bg-subtle focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-accent"
        :class="
          item.status === 'pending'
            ? 'bg-pending-bg/70 border-l-[3px] border-l-pending-accent pl-[13px]'
            : 'bg-surface'
        "
        @click="emit('selectItem', item)"
      >
        <div class="flex items-center justify-between gap-2">
          <span
            class="font-mono text-xs tabular-nums"
            :class="item.status === 'pending' ? 'text-pending-text font-semibold' : 'text-ink-muted'"
          >
            Поз.&nbsp;№{{ item.id }}
          </span>
          <span
            class="inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap"
            :class="
              item.status === 'pending'
                ? 'bg-pending-bg text-pending-text border border-pending-border'
                : 'bg-matched-bg text-matched-text border border-matched-border'
            "
          >
            {{ item.status === 'pending' ? 'Ожидает подбора' : 'Подобрана' }}
          </span>
        </div>

        <p class="mt-1.5 text-xs text-ink-muted leading-snug">
          <span class="font-medium">Запрос:</span>
          {{ normalizeUnits(item.clientName) }}
        </p>

        <div v-if="item.status === 'matched'" class="mt-1">
          <p class="text-[14px] font-medium text-ink leading-snug">
            {{ normalizeUnits(item.supplierName ?? '') }}
          </p>
          <span
            v-if="item.supplierSku"
            class="mt-1 inline-block font-mono text-[11px] text-ink-muted bg-subtle px-1.5 py-0.5 rounded whitespace-nowrap"
          >
            {{ item.supplierSku }}
          </span>
        </div>
        <p v-else class="mt-1 text-[13px] font-medium text-pending-text leading-snug">
          Менеджер подбирает подходящий товар поставщика
        </p>

        <div class="mt-2.5 flex items-baseline justify-between gap-2 font-mono text-xs tabular-nums">
          <span class="text-ink-secondary whitespace-nowrap">
            {{ item.quantity }}&nbsp;{{ item.unit }}
            <template v-if="item.status === 'matched'">
              × {{ formatRubles(item.unitPriceKopecks) }}
            </template>
          </span>
          <span
            class="whitespace-nowrap"
            :class="item.status === 'pending' ? 'text-ink-muted font-sans' : 'text-[14px] font-semibold text-ink'"
          >
            {{ item.status === 'pending' ? 'Цена и сумма: —' : formatRubles(item.lineTotalKopecks) }}
          </span>
        </div>

        <div class="mt-1.5 flex items-center justify-between gap-2 text-xs">
          <span :class="item.status === 'pending' ? 'text-pending-text font-medium' : 'text-ink-muted'">
            Отгрузка: {{ item.shippingEta ? normalizeUnits(item.shippingEta) : 'уточняется' }}
          </span>
          <ChevronRight class="h-3.5 w-3.5 text-ink-muted shrink-0" :stroke-width="1.75" />
        </div>
      </button>

      <div v-if="filteredItems.length === 0" class="py-8 px-4 text-center text-sm text-ink-secondary">
        В этом фильтре нет позиций.
      </div>

      <!-- Mobile summary footer -->
      <div class="bg-[#F6F8FA] px-4 py-4">
        <div class="flex items-baseline justify-between gap-2">
          <span class="text-[13px] font-semibold text-ink">
            Итого ({{ stats.matchedCount }} из {{ stats.totalCount }})
          </span>
          <span class="font-mono text-lg font-semibold text-ink tabular-nums whitespace-nowrap">
            {{ formatRubles(stats.totalKopecks) }}
          </span>
        </div>
        <p class="mt-1 text-xs leading-relaxed text-ink-secondary">
          Учебный счёт {{ order.invoice.number }}.
          <span v-if="stats.pendingCount > 0">
            Поз. без оценки ({{ stats.pendingCount }}) не включены.
          </span>
        </p>

        <a
          v-if="scenario.invoiceAvailable"
          :href="order.invoice.url"
          :download="order.invoice.filename"
          class="mt-3 inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded bg-surface border border-border-strong px-4 py-2 text-sm font-medium text-ink active:bg-subtle transition-colors duration-150"
          @click="emit('downloadInvoice')"
        >
          <FileDown class="h-4 w-4" :stroke-width="1.75" />
          Скачать {{ order.invoice.number }}.pdf
        </a>
      </div>
    </div>
  </section>
</template>
