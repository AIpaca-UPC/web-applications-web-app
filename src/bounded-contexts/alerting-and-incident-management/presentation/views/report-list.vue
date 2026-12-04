<script setup>
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import useIncidentStore from '../../application/incident.store.js'
import { Incident } from '../../domain/model/incident.entity.js'
import accessProfileStore from '@/shared/application/access-profile.store.js'

const { t } = useI18n()
const store = useIncidentStore()
const access = accessProfileStore()

/** Which kind of report is listed. */
const tab = ref('incidents')

/**
 * Only the driver acts on reports. A tutor reads them: they are told what happened to the
 * service, but closing or withdrawing a report is the job of whoever runs it.
 */
const canManage = computed(() => access.isDriver)

const openIncidents = computed(() => store.incidents.filter((incident) => !incident.resolved).length)

/** Label of a priority code, reusing the words the report forms already show. */
function priorityLabel(priority) {
  const key = { REGULAR: 'incidentForm.regular', IMPORTANT: 'incidentForm.important', CRITICAL: 'incidentForm.critical' }[priority]
  return key ? t(key) : priority
}

function prioritySeverity(priority) {
  return { CRITICAL: 'danger', IMPORTANT: 'warn' }[priority] ?? 'secondary'
}

/** Label of a delay range, reusing the words the delay form shows. */
function magnitudeLabel(magnitude) {
  const key = { FIVE_MINUTES: 'delayForm.5min', TEN_MINUTES: 'delayForm.10min', FIFTEEN_MINUTES_OR_MORE: 'delayForm.15min' }[magnitude]
  return key ? t(key) : magnitude
}

function formatMoment(value) {
  if (!value) return '—'
  const moment = new Date(value)
  return Number.isNaN(moment.getTime())
      ? '—'
      : `${moment.toLocaleDateString()} · ${moment.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
}

/**
 * Closes an incident. The whole incident travels back unchanged except for the intent to close
 * it; when it was closed is recorded by the platform.
 */
function resolve(incident) {
  if (!window.confirm(t('reports.confirmResolve'))) return
  store.updateIncident(new Incident({ ...incident, resolved: true }))
}

function removeIncident(incident) {
  if (window.confirm(t('reports.confirmDelete'))) store.deleteIncident(incident)
}

function removeDelay(delay) {
  if (window.confirm(t('reports.confirmDelete'))) store.deleteDelay(delay)
}

function refresh() {
  store.fetchIncidents()
  store.fetchDelays()
}

onMounted(refresh)
</script>

<template>
  <section class="reports-view">
    <header class="reports-header">
      <div>
        <h1 class="reports-title">{{ t('reports.title') }}</h1>
        <p class="reports-subtitle">{{ t('reports.subtitle') }}</p>
      </div>
      <div class="reports-actions">
        <pv-button
            icon="pi pi-arrow-left"
            :label="t('reports.backToNotifications')"
            severity="secondary"
            text
            @click="$router.push({ name: 'notifications-list' })"
        />
        <pv-button icon="pi pi-refresh" :label="t('reports.refresh')" severity="secondary" outlined @click="refresh" />
      </div>
    </header>

    <div class="reports-tabs" role="tablist">
      <button type="button" role="tab" :aria-selected="tab === 'incidents'" :class="{ active: tab === 'incidents' }" @click="tab = 'incidents'">
        {{ t('reports.incidents') }} <span class="count">{{ store.incidents.length }}</span>
      </button>
      <button type="button" role="tab" :aria-selected="tab === 'delays'" :class="{ active: tab === 'delays' }" @click="tab = 'delays'">
        {{ t('reports.delays') }} <span class="count">{{ store.delays.length }}</span>
      </button>
    </div>

    <template v-if="tab === 'incidents'">
      <p v-if="openIncidents" class="reports-summary">{{ t('reports.openSummary', { count: openIncidents }) }}</p>

      <ul v-if="store.incidents.length" class="report-list">
        <li v-for="incident in store.incidents" :key="incident.id" class="report-card" :class="{ closed: incident.resolved }">
          <div class="report-main">
            <div class="report-tags">
              <pv-tag :value="priorityLabel(incident.priority)" :severity="prioritySeverity(incident.priority)" />
              <pv-tag
                  :value="incident.resolved ? t('reports.resolved') : t('reports.open')"
                  :severity="incident.resolved ? 'success' : 'info'"
              />
            </div>
            <p class="report-title">{{ incident.title }}</p>
            <p class="report-text">{{ incident.message }}</p>
            <p class="report-meta">
              {{ t('reports.reportedAt', { moment: formatMoment(incident.createdAt) }) }}
              <span v-if="incident.resolved && incident.resolvedAt"> · {{ t('reports.resolvedAt', { moment: formatMoment(incident.resolvedAt) }) }}</span>
            </p>
          </div>
          <div v-if="canManage" class="report-side">
            <pv-button v-if="!incident.resolved" icon="pi pi-check" :label="t('reports.resolve')" size="small" @click="resolve(incident)" />
            <pv-button icon="pi pi-trash" :aria-label="t('reports.delete')" severity="danger" text size="small" @click="removeIncident(incident)" />
          </div>
        </li>
      </ul>
      <p v-else class="reports-empty">{{ t('reports.noIncidents') }}</p>
    </template>

    <template v-else>
      <ul v-if="store.delays.length" class="report-list">
        <li v-for="delay in store.delays" :key="delay.id" class="report-card">
          <div class="report-main">
            <div class="report-tags">
              <pv-tag :value="magnitudeLabel(delay.magnitude)" severity="warn" />
              <pv-tag :value="priorityLabel(delay.priority)" :severity="prioritySeverity(delay.priority)" />
            </div>
            <p class="report-title">{{ delay.cause }}</p>
            <p class="report-meta">{{ t('reports.reportedAt', { moment: formatMoment(delay.createdAt) }) }}</p>
          </div>
          <div v-if="canManage" class="report-side">
            <pv-button icon="pi pi-trash" :aria-label="t('reports.delete')" severity="danger" text size="small" @click="removeDelay(delay)" />
          </div>
        </li>
      </ul>
      <p v-else class="reports-empty">{{ t('reports.noDelays') }}</p>
    </template>

    <p v-if="store.errors.length" class="reports-error" role="alert">{{ t('reports.error') }}</p>
  </section>
</template>

<style scoped>
.reports-view {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.reports-header {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: flex-start;
  justify-content: space-between;
}

.reports-title {
  margin: 0;
  font-size: 1.6rem;
  color: var(--rumbo-green-900);
}

.reports-subtitle,
.reports-summary,
.reports-empty {
  margin: 0.25rem 0 0;
  color: var(--rumbo-muted);
}

.reports-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.reports-tabs {
  display: flex;
  gap: 0.25rem;
  border-bottom: 1px solid var(--rumbo-border, #e5e7eb);
}

.reports-tabs button {
  padding: 0.6rem 1rem;
  border: 0;
  border-bottom: 2px solid transparent;
  background: none;
  font: inherit;
  font-weight: 600;
  color: var(--rumbo-muted);
  cursor: pointer;
}

.reports-tabs button.active {
  border-bottom-color: var(--rumbo-teal);
  color: var(--rumbo-green-900);
}

.reports-tabs .count {
  margin-left: 0.35rem;
  padding: 0.05rem 0.45rem;
  border-radius: 999px;
  background: var(--rumbo-teal-soft, #e6f4f1);
  font-size: 0.75rem;
}

.report-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.report-card {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
  justify-content: space-between;
  padding: 1rem 1.15rem;
  border: 1px solid var(--rumbo-border, #e5e7eb);
  border-radius: 0.9rem;
  background: var(--rumbo-surface, #ffffff);
}

.report-card.closed {
  opacity: 0.75;
}

.report-main {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.report-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.report-title {
  margin: 0.25rem 0 0;
  font-weight: 600;
  color: var(--rumbo-green-900);
}

.report-text {
  margin: 0;
  line-height: 1.5;
}

.report-meta {
  margin: 0;
  font-size: 0.8rem;
  color: var(--rumbo-muted);
}

.report-side {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
}

.reports-error {
  margin: 0;
  color: #dc2626;
}

@media (max-width: 600px) {
  .report-card {
    flex-direction: column;
  }
}
</style>
