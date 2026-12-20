<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import type { OrderScenario, PipelineStep } from '../types/order'
import { formatRubles } from '../utils/format'

defineProps<{
  steps: PipelineStep[]
  scenario: OrderScenario
  totalKopecks: number
}>()

function stepState(stepId: number, activeStep: number): 'done' | 'current' | 'upcoming' {
  if (stepId < activeStep) return 'done'
  if (stepId === activeStep) return 'current'
  return 'upcoming'
}
</script>

<template>
  <section
    aria-label="Статус обработки заявки и оплаты"
    class="bg-surface border border-border rounded-md overflow-hidden"
  >
    <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] divide-y lg:divide-y-0 lg:divide-x divide-border">
      <!-- Left: Fulfillment track -->
      <div class="p-4 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-5">
          <h2 class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Обработка заявки
          </h2>
          <span
            class="text-xs font-medium px-2 py-0.5 rounded"
            :class="
              scenario.actionRequired
                ? 'bg-pending-bg text-pending-text border border-pending-border'
                : 'bg-subtle text-ink-secondary'
            "
          >
            {{ scenario.actionRequired ? 'Требуется действие покупателя' : 'Действие не требуется' }}
          </span>
        </div>

        <!-- Horizontal stepper with exact center-to-center connector lines -->
        <ol class="grid grid-cols-5" aria-label="Этапы обработки заявки">
          <li
            v-for="(step, idx) in steps"
            :key="step.id"
            class="relative flex flex-col items-center text-center"
          >
            <!-- Left connector line -->
            <div
              v-if="idx > 0"
              aria-hidden="true"
              class="absolute top-[13px] left-0 right-1/2 h-[2px]"
              :class="step.id <= scenario.activeStep ? 'bg-accent' : 'bg-border'"
            />
            <!-- Right connector line -->
            <div
              v-if="idx < steps.length - 1"
              aria-hidden="true"
              class="absolute top-[13px] left-1/2 right-0 h-[2px]"
              :class="step.id < scenario.activeStep ? 'bg-accent' : 'bg-border'"
            />

            <!-- Circle node -->
            <div
              class="relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-mono font-semibold tabular-nums transition-colors duration-150"
              :class="{
                'bg-accent text-white': stepState(step.id, scenario.activeStep) === 'done',
                'bg-surface text-accent border-2 border-accent':
                  stepState(step.id, scenario.activeStep) === 'current',
                'bg-surface text-ink-muted border border-border-strong':
                  stepState(step.id, scenario.activeStep) === 'upcoming',
              }"
              :aria-current="stepState(step.id, scenario.activeStep) === 'current' ? 'step' : undefined"
            >
              <Check
                v-if="stepState(step.id, scenario.activeStep) === 'done'"
                class="h-3.5 w-3.5"
                :stroke-width="2.5"
              />
              <span v-else>{{ step.id }}</span>
            </div>

            <!-- Step label -->
            <span
              class="mt-2 px-1 text-[11px] sm:text-[13px] leading-snug"
              :class="{
                'font-semibold text-accent': stepState(step.id, scenario.activeStep) === 'current',
                'font-medium text-ink': stepState(step.id, scenario.activeStep) === 'done',
                'text-ink-muted': stepState(step.id, scenario.activeStep) === 'upcoming',
              }"
            >
              <span class="hidden sm:inline">{{ step.label }}</span>
              <span class="sm:hidden">{{ step.shortLabel }}</span>
            </span>

            <!-- Optional sublabel (e.g. 9 из 10) -->
            <span
              v-if="scenario.stepSubtitle[step.id]"
              class="mt-0.5 font-mono text-[11px] tabular-nums"
              :class="
                stepState(step.id, scenario.activeStep) === 'current'
                  ? 'text-accent font-medium'
                  : 'text-ink-muted'
              "
            >
              {{ scenario.stepSubtitle[step.id] }}
            </span>
          </li>
        </ol>

        <!-- Current status explanation -->
        <div class="mt-5 rounded bg-subtle px-3.5 py-3 text-[13px] leading-relaxed text-ink">
          <p>
            <span class="font-semibold">Сейчас:</span>
            {{ scenario.currentSummary }}
          </p>
          <p class="mt-1 text-ink-secondary">
            <span class="font-medium text-ink">Дальше:</span>
            {{ scenario.nextStepSummary }}
            <span class="font-medium text-ink">{{ scenario.actionSummary }}</span>
          </p>
        </div>
      </div>

      <!-- Right: Independent Payment track -->
      <div class="p-4 sm:p-6 flex flex-col justify-between bg-[#FAFBFC] lg:bg-surface">
        <div>
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Оплата
            </h2>
            <span
              class="inline-flex items-center rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap"
              :class="
                scenario.paymentStatus === 'paid'
                  ? 'bg-matched-bg text-matched-text border border-matched-border'
                  : 'bg-subtle text-ink-secondary border border-border'
              "
            >
              {{ scenario.paymentLabel }}
            </span>
          </div>

          <p class="mt-2 text-xs leading-relaxed text-ink-muted">
            {{ scenario.paymentHint }}
          </p>
        </div>

        <div class="mt-5 pt-4 border-t border-border">
          <div class="text-xs text-ink-muted mb-1">
            Сумма по оценённым позициям
          </div>
          <div class="font-mono text-2xl sm:text-[26px] font-semibold tracking-tight text-ink tabular-nums">
            {{ formatRubles(totalKopecks) }}
          </div>
          <p class="mt-1.5 text-xs leading-relaxed text-ink-secondary">
            {{ scenario.totalCaption }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
