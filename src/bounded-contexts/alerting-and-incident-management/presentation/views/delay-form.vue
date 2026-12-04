<script setup>
import { useI18n } from "vue-i18n";
import { computed, ref } from "vue";
import { Delay } from "../../domain/model/delay.entity.js";
import useIncidentStore from "../../application/incident.store.js";

const { t } = useI18n();
const store = useIncidentStore();
const { errors, addDelay } = store;

const emit = defineEmits(['close']);

const form = ref({
  magnitude: 'FIVE_MINUTES',
  cause: ''
});

// Ranges travel as codes; the translated label is only what the driver taps.
const magnitudeOptions = computed(() => [
  { label: t('delayForm.5min'), value: 'FIVE_MINUTES' },
  { label: t('delayForm.10min'), value: 'TEN_MINUTES' },
  { label: t('delayForm.15min'), value: 'FIFTEEN_MINUTES_OR_MORE' },
]);

const saveDelay = () => {
  if (!form.value.cause) return;

  const delay = new Delay({
    cause: form.value.cause.trim(),
    priority: 'REGULAR',
    magnitude: form.value.magnitude,
    studentIds: [],
  });

  addDelay(delay);
  emit('close', true);
};

const closeModal = () => {
  emit('close', false);
};
</script>

<template>
  <div class="delay-form-container">
    <p class="form-subtitle">{{ t('delayForm.subtitle')}}</p>

    <!-- Selector de magnitud -->
    <div class="magnitude-grid flex gap-2 mb-4">
      <pv-button
          v-for="option in magnitudeOptions"
          :key="option.value"
          type="button"
          :label="option.label"
          class="flex-1 magnitude-option-btn"
          :class="{ 'magnitude-active': form.magnitude === option.value }"
          @click="form.magnitude = option.value"
      />
    </div>

    <!-- Input de causa -->
    <div class="field mb-4">
      <pv-input-text
          id="cause"
          v-model="form.cause"
          class="w-full custom-input"
          :placeholder="t('delayForm.cause')"
          required
      />
    </div>

    <!-- Botones de acción -->
    <div class="modal-actions flex justify-content-end align-items-center gap-3">
      <pv-button
          type="button"
          :label="t('delayForm.cancel')"
          class="p-button-text btn-cancel-custom"
          @click="closeModal"
      />
      <pv-button
          type="button"
          :label="t('delayForm.save')"
          class="btn-confirm-custom"
          :disabled="!form.cause.trim()"
          @click="saveDelay"
      />
    </div>

    <div v-if="errors && errors.length" class="text-red-500 mt-3 text-sm">
      {{ t('errors.occurred') }}: {{ errors.map(e => e.message).join(', ') }}
    </div>
  </div>
</template>