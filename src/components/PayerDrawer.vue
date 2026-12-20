<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { Copy, X } from 'lucide-vue-next'
import type { OrderData } from '../types/order'
import { SUPPLIER_INFO } from '../data/scenarios'

const props = defineProps<{
  open: boolean
  order: OrderData
}>()

const emit = defineEmits<{
  close: []
  copy: [value: string, label: string]
}>()

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) {
    emit('close')
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-backdrop">
      <div
        v-if="open"
        class="fixed inset-0 z-40 bg-ink/30"
        aria-hidden="true"
        @click="emit('close')"
      />
    </Transition>

    <Transition name="drawer-panel">
      <aside
        v-if="open"
        role="dialog"
        aria-modal="true"
        aria-label="Реквизиты покупателя и поставщика"
        class="fixed inset-y-0 right-0 z-50 w-full max-w-[440px] bg-surface border-l border-border shadow-xl flex flex-col"
      >
        <div class="flex items-center justify-between gap-3 px-5 py-4 border-b border-border">
          <h2 class="text-sm font-semibold text-ink">
            Реквизиты и адрес
          </h2>
          <button
            type="button"
            class="inline-flex h-9 w-9 items-center justify-center rounded text-ink-muted hover:bg-subtle hover:text-ink transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            aria-label="Закрыть панель"
            @click="emit('close')"
          >
            <X class="h-4 w-4" :stroke-width="2" />
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div class="rounded bg-pending-bg border border-pending-border px-3.5 py-2.5 text-xs leading-relaxed text-pending-text">
            {{ order.payer.note }}
          </div>

          <div>
            <h3 class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-2">
              Покупатель / Плательщик
            </h3>
            <dl class="divide-y divide-border text-[13px]">
              <div class="py-2.5 flex items-start justify-between gap-4">
                <dt class="text-ink-secondary shrink-0">Организация</dt>
                <dd class="text-right font-medium text-ink">{{ order.payer.name }}</dd>
              </div>
              <div class="py-2.5 flex items-center justify-between gap-4">
                <dt class="text-ink-secondary">ИНН</dt>
                <dd class="flex items-center gap-2 font-mono text-ink tabular-nums">
                  <span>{{ order.payer.inn }}</span>
                  <button
                    type="button"
                    class="text-accent hover:text-accent-hover cursor-pointer"
                    aria-label="Скопировать ИНН"
                    @click="emit('copy', order.payer.inn, 'ИНН скопирован')"
                  >
                    <Copy class="h-3.5 w-3.5" :stroke-width="1.75" />
                  </button>
                </dd>
              </div>
              <div class="py-2.5 flex items-center justify-between gap-4">
                <dt class="text-ink-secondary">КПП</dt>
                <dd class="flex items-center gap-2 font-mono text-ink tabular-nums">
                  <span>{{ order.payer.kpp }}</span>
                  <button
                    type="button"
                    class="text-accent hover:text-accent-hover cursor-pointer"
                    aria-label="Скопировать КПП"
                    @click="emit('copy', order.payer.kpp, 'КПП скопирован')"
                  >
                    <Copy class="h-3.5 w-3.5" :stroke-width="1.75" />
                  </button>
                </dd>
              </div>
              <div class="py-2.5 flex items-start justify-between gap-4">
                <dt class="text-ink-secondary shrink-0">Адрес</dt>
                <dd class="text-right text-ink">{{ order.payer.address }}</dd>
              </div>
              <div class="py-2.5 flex items-center justify-between gap-4">
                <dt class="text-ink-secondary">Email</dt>
                <dd class="flex items-center gap-2 text-ink">
                  <span class="font-mono text-xs">{{ order.payer.email }}</span>
                  <button
                    type="button"
                    class="text-accent hover:text-accent-hover cursor-pointer"
                    aria-label="Скопировать email"
                    @click="emit('copy', order.payer.email, 'Email скопирован')"
                  >
                    <Copy class="h-3.5 w-3.5" :stroke-width="1.75" />
                  </button>
                </dd>
              </div>
            </dl>
          </div>

          <div class="pt-4 border-t border-border">
            <h3 class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-2">
              Поставщик и документ
            </h3>
            <dl class="divide-y divide-border text-[13px]">
              <div class="py-2.5 flex items-start justify-between gap-4">
                <dt class="text-ink-secondary shrink-0">Поставщик</dt>
                <dd class="text-right font-medium text-ink">{{ SUPPLIER_INFO.name }}</dd>
              </div>
              <div class="py-2.5 flex items-center justify-between gap-4">
                <dt class="text-ink-secondary">Номер счёта</dt>
                <dd class="font-mono text-ink tabular-nums">{{ order.invoice.number }}</dd>
              </div>
              <div class="py-2.5">
                <p class="text-xs leading-relaxed text-ink-muted">
                  {{ SUPPLIER_INFO.note }}
                </p>
              </div>
            </dl>
          </div>
        </div>

        <div class="px-5 py-3.5 border-t border-border bg-[#F6F8FA]">
          <button
            type="button"
            class="w-full min-h-[40px] rounded bg-surface border border-border-strong text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            @click="emit('close')"
          >
            Закрыть
          </button>
        </div>
      </aside>
    </Transition>
  </Teleport>
</template>
