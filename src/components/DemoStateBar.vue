<script setup lang="ts">
import type { OrderScenario, ScenarioId } from '../types/order'

defineProps<{
  scenarios: OrderScenario[]
  activeId: ScenarioId
}>()

const emit = defineEmits<{
  select: [id: ScenarioId]
}>()
</script>

<template>
  <div class="bg-[#E8EDF2] border-b border-border">
    <div class="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-2.5">
      <div class="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3 min-w-0">
          <div class="flex items-center justify-between gap-2 shrink-0">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Демо-режим: состояние заявки
            </span>
            <span class="text-[11px] text-ink-muted lg:hidden whitespace-nowrap">
              Учебные данные
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Переключатель состояний заявки для демонстрации"
            class="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0 -mx-1 px-1"
          >
            <button
              v-for="scenario in scenarios"
              :key="scenario.id"
              type="button"
              role="tab"
              :aria-selected="scenario.id === activeId"
              class="shrink-0 px-2.5 py-1.5 sm:py-1 rounded text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              :class="
                scenario.id === activeId
                  ? 'bg-surface text-accent border border-accent/40 shadow-[0_1px_2px_rgba(17,24,39,0.06)]'
                  : 'text-ink-secondary border border-transparent hover:bg-surface/70 hover:text-ink'
              "
              @click="emit('select', scenario.id)"
            >
              <span class="hidden sm:inline">{{ scenario.tabLabel }}</span>
              <span class="sm:hidden">{{ scenario.shortTabLabel }}</span>
            </button>
          </div>
        </div>

        <p class="hidden lg:block text-xs text-ink-muted whitespace-nowrap shrink-0">
          Учебные данные · Не для реальной оплаты
        </p>
      </div>
    </div>
  </div>
</template>
