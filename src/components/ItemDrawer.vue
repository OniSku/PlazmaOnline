<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { Copy, X } from 'lucide-vue-next'
import type { OrderItem } from '../types/order'
import { formatRubles, normalizeUnits } from '../utils/format'

const props = defineProps<{
  item: OrderItem | null
}>()

const emit = defineEmits<{
  close: []
  copy: [value: string, label: string]
}>()

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.item) {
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
        v-if="item"
        class="fixed inset-0 z-40 bg-ink/30"
        aria-hidden="true"
        @click="emit('close')"
      />
    </Transition>

    <Transition name="drawer-panel">
      <aside
        v-if="item"
        role="dialog"
        aria-modal="true"
        :aria-label="`Детали позиции №${item.id}`"
        class="fixed inset-y-0 right-0 z-50 w-full max-w-[440px] bg-surface border-l border-border shadow-xl flex flex-col"
      >
        <div class="flex items-center justify-between gap-3 px-5 py-4 border-b border-border">
          <div class="flex items-center gap-2.5">
            <span class="font-mono text-sm font-semibold text-ink tabular-nums">
              Позиция №{{ item.id }}
            </span>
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
          </div>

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
          <div>
            <div class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Исходная позиция из заявки покупателя
            </div>
            <p class="mt-1.5 text-[15px] font-medium text-ink leading-snug">
              {{ normalizeUnits(item.clientName) }}
            </p>
          </div>

          <div class="pt-4 border-t border-border">
            <div class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Подобранный товар поставщика
            </div>

            <template v-if="item.status === 'matched'">
              <p class="mt-1.5 text-[15px] font-medium text-ink leading-snug">
                {{ normalizeUnits(item.supplierName ?? '') }}
              </p>

              <div v-if="item.supplierSku" class="mt-2.5 flex items-center gap-2">
                <span class="font-mono text-xs text-ink-secondary bg-subtle px-2 py-1 rounded whitespace-nowrap">
                  Арт. {{ item.supplierSku }}
                </span>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 text-xs text-accent hover:text-accent-hover cursor-pointer"
                  @click="emit('copy', item.supplierSku, `Артикул ${item.supplierSku} скопирован`)"
                >
                  <Copy class="h-3.5 w-3.5" :stroke-width="1.75" />
                  Копировать
                </button>
              </div>

              <p v-if="item.isDemoEstimate" class="mt-3 text-xs leading-relaxed text-pending-text bg-pending-bg border border-pending-border rounded px-3 py-2">
                В этом демо-сценарии позиция №10 заполнена условными данными, чтобы показать финальный вид заявки.
              </p>
            </template>

            <div v-else class="mt-2 rounded bg-pending-bg border border-pending-border px-3.5 py-3 text-[13px] leading-relaxed text-pending-text">
              Менеджер подбирает подходящий товар у поставщиков. Позиция не является бесплатной и не считается ошибкой — цена и срок появятся после подтверждения наличия.
            </div>
          </div>

          <div class="pt-4 border-t border-border">
            <div class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-3">
              Расчёт и отгрузка
            </div>

            <dl class="divide-y divide-border text-[13px]">
              <div class="py-2.5 flex items-center justify-between gap-4">
                <dt class="text-ink-secondary">Количество</dt>
                <dd class="font-mono text-ink tabular-nums">{{ item.quantity }}&nbsp;{{ item.unit }}</dd>
              </div>
              <div class="py-2.5 flex items-center justify-between gap-4">
                <dt class="text-ink-secondary">Цена за единицу</dt>
                <dd class="font-mono tabular-nums" :class="item.status === 'pending' ? 'text-ink-muted' : 'text-ink'">
                  {{ formatRubles(item.unitPriceKopecks) }}
                </dd>
              </div>
              <div class="py-2.5 flex items-center justify-between gap-4">
                <dt class="text-ink-secondary font-medium">Сумма по позиции</dt>
                <dd class="font-mono text-[15px] font-semibold tabular-nums" :class="item.status === 'pending' ? 'text-ink-muted' : 'text-ink'">
                  {{ formatRubles(item.lineTotalKopecks) }}
                </dd>
              </div>
              <div class="py-2.5 flex items-start justify-between gap-4">
                <dt class="text-ink-secondary shrink-0">Срок отгрузки</dt>
                <dd
                  class="text-right leading-snug"
                  :class="item.status === 'pending' ? 'text-pending-text font-medium' : 'text-ink'"
                >
                  {{ item.shippingEta ? normalizeUnits(item.shippingEta) : 'Уточняется после подбора' }}
                </dd>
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
