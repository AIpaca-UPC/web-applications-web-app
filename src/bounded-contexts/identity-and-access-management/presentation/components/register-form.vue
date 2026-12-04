<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import SelectButton from 'primevue/selectbutton'
import Button from 'primevue/button'
import authStore from '../../application/auth.store.js'
import accessProfileStore from '@/shared/application/access-profile.store.js'

const router = useRouter()
const { t, te } = useI18n()
const auth = authStore()
const accessProfile = accessProfileStore()

const form = ref({
  username: '',
  password: '',
  firstName: '',
  lastName: '',
  phoneNumber: '',
  profileType: 'TUTOR',
})

const roleOptions = computed(() => [
  { label: t('access.tutor.name'), value: 'TUTOR' },
  { label: t('access.driver.name'), value: 'DRIVER' },
])

/** A Peruvian mobile number: nine digits, no country code, as the platform stores it. */
const phoneIsValid = computed(() => /^\d{9}$/.test(form.value.phoneNumber.trim()))

/**
 * The same limits the platform enforces, checked here only so the button tells the person
 * what is missing before a request is spent. The platform still decides.
 */
const canSubmit = computed(() =>
    !auth.working
    && form.value.username.trim().length >= 3
    && form.value.password.length >= 8
    && form.value.firstName.trim()
    && form.value.lastName.trim()
    && phoneIsValid.value,
)

/**
 * The last step of registering is signing in, so its refusals can surface here too; those
 * are worded under access.signIn and are looked up there.
 */
const errorMessage = computed(() => {
  if (!auth.error) return ''
  const own = `access.register.errors.${auth.error}`
  const signIn = `access.signIn.errors.${auth.error}`
  return te(own) ? t(own) : te(signIn) ? t(signIn) : t('access.register.errors.unavailable')
})

async function submit() {
  if (!canSubmit.value) return

  if (!(await auth.register({ ...form.value }))) {
    form.value.password = ''
    return
  }

  await router.push(accessProfile.landingPath)
}
</script>

<template>
  <form class="register" @submit.prevent="submit">
    <p class="register-eyebrow">{{ $t('access.register.eyebrow') }}</p>
    <h1 class="register-title">{{ $t('access.register.title') }}</h1>
    <p class="register-description">{{ $t('access.register.description') }}</p>

    <div class="register-field">
      <span>{{ $t('access.register.role') }}</span>
      <SelectButton
          v-model="form.profileType"
          :options="roleOptions"
          option-label="label"
          option-value="value"
          :allow-empty="false"
          :disabled="auth.working"
      />
    </div>

    <div class="register-row">
      <label class="register-field">
        <span>{{ $t('access.register.firstName') }}</span>
        <InputText v-model="form.firstName" autocomplete="given-name" :disabled="auth.working" />
      </label>
      <label class="register-field">
        <span>{{ $t('access.register.lastName') }}</span>
        <InputText v-model="form.lastName" autocomplete="family-name" :disabled="auth.working" />
      </label>
    </div>

    <label class="register-field">
      <span>{{ $t('access.register.phoneNumber') }}</span>
      <InputText
          v-model="form.phoneNumber"
          inputmode="numeric"
          maxlength="9"
          autocomplete="tel-national"
          :invalid="form.phoneNumber.length > 0 && !phoneIsValid"
          :disabled="auth.working"
      />
      <small>{{ $t('access.register.phoneHint') }}</small>
    </label>

    <label class="register-field">
      <span>{{ $t('access.register.username') }}</span>
      <InputText v-model="form.username" autocomplete="username" :disabled="auth.working" />
    </label>

    <label class="register-field">
      <span>{{ $t('access.register.password') }}</span>
      <Password
          v-model="form.password"
          :feedback="false"
          toggle-mask
          autocomplete="new-password"
          :disabled="auth.working"
      />
      <small>{{ $t('access.register.passwordHint') }}</small>
    </label>

    <p v-if="auth.error" class="register-error" role="alert">
      {{ errorMessage }}
    </p>

    <Button
        type="submit"
        :label="auth.working ? $t('access.register.submitting') : $t('access.register.submit')"
        :loading="auth.working"
        :disabled="!canSubmit"
    />
  </form>
</template>

<style scoped>
.register {
  display: flex;
  flex-direction: column;
}

.register-eyebrow {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: var(--rumbo-teal);
}

.register-title {
  margin: 0.4rem 0 0;
  font-size: 1.8rem;
  color: var(--rumbo-green-900);
}

.register-description {
  margin: 0.6rem 0 1.5rem;
  color: var(--rumbo-muted);
  line-height: 1.55;
}

.register-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.register-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 1rem;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--rumbo-green-900);
}

.register-field small {
  font-weight: 400;
  color: var(--rumbo-muted);
}

.register-field :deep(.p-password),
.register-field :deep(.p-password-input),
.register-field :deep(.p-inputtext),
.register-field :deep(.p-selectbutton) {
  width: 100%;
}

.register-field :deep(.p-selectbutton .p-togglebutton) {
  flex: 1;
}

.register-error {
  margin: 0 0 1rem;
  color: #dc2626;
  font-size: 0.875rem;
  line-height: 1.45;
}

@media (max-width: 480px) {
  .register-row {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>
