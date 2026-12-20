<script setup lang="ts">
import { Copy, FileDown } from 'lucide-vue-next'
import type { OrderData, OrderScenario } from '../types/order'

defineProps<{
  order: OrderData
  scenario: OrderScenario
}>()

const emit = defineEmits<{
  copy: [value: string, label: string]
  openPayer: []
  downloadInvoice: []
}>()
</script>

<template>
  <header class="bg-surface border-b border-border">
    <div class="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-5">
      <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <h1 class="text-2xl sm:text-[26px] font-semibold tracking-tight text-ink leading-tight">
              Заявка
              <span class="font-mono tabular-nums">№{{ order.number }}</span>
            </h1>
            <button
              type="button"
              class="inline-flex h-8 w-8 items-center justify-center rounded text-ink-muted hover:bg-subtle hover:text-ink transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              aria-label="Скопировать номер заявки"
              title="Скопировать номер заявки"
              @click="emit('copy', order.number, `Номер заявки ${order.number} скопирован`)"
            >
              <Copy class="h-4 w-4" :stroke-width="1.75" />
            </button>
          </div>

          <div class="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-ink-secondary">
            <span class="font-medium text-ink">{{ order.payer.name }}</span>
            <span class="text-border-strong hidden sm:inline" aria-hidden="true">·</span>
            <span class="font-mono tabular-nums text-xs sm:text-[13px]">
              ИНН {{ order.payer.inn }}
              <span class="hidden sm:inline">/ КПП {{ order.payer.kpp }}</span>
            </span>
            <span class="text-border-strong hidden md:inline" aria-hidden="true">·</span>
            <span class="hidden md:inline">{{ order.payer.email }}</span>
            <button
              type="button"
              class="text-accent hover:text-accent-hover underline decoration-accent/40 underline-offset-2 font-medium cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              @click="emit('openPayer')"
            >
              Реквизиты и адрес
            </button>
          </div>
        </div>

        <div class="shrink-0">
          <a
            v-if="scenario.invoiceAvailable"
            :href="order.invoice.url"
            :download="order.invoice.filename"
            class="inline-flex w-full md:w-auto min-h-[44px] items-center justify-center gap-2.5 rounded bg-accent px-4 py-2 text-white hover:bg-accent-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            @click="emit('downloadInvoice')"
          >
            <FileDown class="h-4 w-4 shrink-0" :stroke-width="1.75" />
            <span class="flex flex-col items-start leading-tight text-left">
              <span class="text-sm font-medium">{{ scenario.invoiceLabel }}</span>
              <span class="font-mono text-[11px] text-white/80 tabular-nums">
                {{ scenario.invoiceCaption }}
              </span>
            </span>
          </a>

          <button
            v-else
            type="button"
            disabled
            class="inline-flex w-full md:w-auto min-h-[44px] items-center justify-center gap-2.5 rounded bg-subtle border border-border px-4 py-2 text-ink-muted cursor-not-allowed"
          >
            <FileDown class="h-4 w-4 shrink-0" :stroke-width="1.75" />
            <span class="flex flex-col items-start leading-tight text-left">
              <span class="text-sm font-medium">{{ scenario.invoiceLabel }}</span>
              <span class="text-[11px] text-ink-muted">{{ scenario.invoiceCaption }}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
