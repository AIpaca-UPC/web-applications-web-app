<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import tripsStore from '../../application/trip.store.js'

const props = defineProps({
  /** Whether the dialog is open. */
  visible: { type: Boolean, default: false },
})
const emit = defineEmits(['update:visible', 'generated'])

const { t, locale } = useI18n()
const trips = tripsStore()

const routes = ref([])
const loadingRoutes = ref(false)
const routeId = ref(null)
const serviceDate = ref(todayInLima())
const working = ref(false)
const reason = ref(null)

/** Today as the service counts it, in Lima, as YYYY-MM-DD. */
function todayInLima() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date())
}

/** The English weekday of a YYYY-MM-DD date, which is how routes store their days. */
function weekdayOf(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' })
      .format(new Date(Date.UTC(year, month - 1, day)))
}

/** An English weekday written in the language the screen is shown in. */
function localizedDay(englishDay) {
  const reference = { Sunday: 4, Monday: 5, Tuesday: 6, Wednesday: 7, Thursday: 8, Friday: 9, Saturday: 10 }
  return new Intl.DateTimeFormat(locale.value, { weekday: 'long', timeZone: 'UTC' })
      .format(new Date(Date.UTC(2026, 0, reference[englishDay])))
}

const selectedRoute = computed(() => routes.value.find((route) => route.id === routeId.value) ?? null)

const operatesOnDate = computed(() =>
    !selectedRoute.value || !serviceDate.value || selectedRoute.value.days.includes(weekdayOf(serviceDate.value)),
)

/** Known refusals of the platform, worded for the person; anything else reads as unavailable. */
const reasonKey = computed(() => {
  if (!reason.value) return null
  const known = ['TripAlreadyGenerated', 'RouteDoesNotOperateOnDate', 'RouteNotPublished', 'RouteNotFound']
  return `trips.generate.errors.${known.includes(reason.value) ? reason.value : 'Unavailable'}`
})

watch(
    () => props.visible,
    async (open) => {
      if (!open) return
      reason.value = null
      serviceDate.value = todayInLima()
      loadingRoutes.value = true
      routes.value = await trips.publishedRoutes()
      loadingRoutes.value = false
      if (!routes.value.some((route) => route.id === routeId.value)) routeId.value = routes.value[0]?.id ?? null
    },
    { immediate: true },
)

function close() {
  emit('update:visible', false)
}

async function submit() {
  if (!routeId.value || !serviceDate.value) return
  // The platform refuses a day the route does not run; saying so here saves a request.
  if (!operatesOnDate.value) {
    reason.value = 'RouteDoesNotOperateOnDate'
    return
  }

  working.value = true
  reason.value = null
  const outcome = await trips.generateTrip(routeId.value, serviceDate.value)
  working.value = false

  if (!outcome.ok) {
    reason.value = outcome.reason
    return
  }

  emit('generated')
  close()
}
</script>

<template>
  <pv-dialog
      :visible="visible"
      modal
      :header="t('trips.generate.title')"
      :style="{ width: '28rem', maxWidth: '94vw' }"
      @update:visible="emit('update:visible', $event)"
  >
    <form class="generate" @submit.prevent="submit">
      <p class="generate-hint">{{ t('trips.generate.hint') }}</p>

      <label class="generate-field">
        <span>{{ t('trips.generate.route') }}</span>
        <pv-select
            v-model="routeId"
            :options="routes"
            option-label="name"
            option-value="id"
            :loading="loadingRoutes"
            :placeholder="t('trips.generate.routePlaceholder')"
            :empty-message="t('trips.generate.noRoutes')"
            :disabled="working"
        />
      </label>

      <p v-if="selectedRoute" class="generate-days">
        {{ t('trips.generate.operates', { days: selectedRoute.days.map(localizedDay).join(', ') }) }}
      </p>

      <label class="generate-field">
        <span>{{ t('trips.generate.date') }}</span>
        <input v-model="serviceDate" type="date" class="generate-date" :disabled="working" required />
      </label>

      <p v-if="reasonKey" class="generate-error" role="alert">{{ t(reasonKey) }}</p>

      <div class="generate-actions">
        <pv-button type="button" :label="t('trips.generate.cancel')" severity="secondary" text :disabled="working" @click="close" />
        <pv-button
            type="submit"
            icon="pi pi-calendar-plus"
            :label="working ? t('trips.generate.submitting') : t('trips.generate.submit')"
            :loading="working"
            :disabled="!routeId || !serviceDate"
        />
      </div>
    </form>
  </pv-dialog>
</template>

<style scoped>
.generate {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.generate-hint,
.generate-days {
  margin: 0;
  font-size: 0.875rem;
  color: var(--rumbo-muted);
  line-height: 1.5;
}

.generate-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--rumbo-green-900);
}

.generate-field :deep(.p-select) {
  width: 100%;
}

.generate-date {
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--rumbo-border, #d1d5db);
  border-radius: 6px;
  font: inherit;
  color: inherit;
  background: #ffffff;
}

.generate-error {
  margin: 0;
  color: #dc2626;
  font-size: 0.875rem;
  line-height: 1.45;
}

.generate-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
</style>
