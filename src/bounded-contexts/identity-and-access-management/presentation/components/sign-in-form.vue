<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'
import authStore from '../../application/auth.store.js'
import accessProfileStore from '@/shared/application/access-profile.store.js'

const route = useRoute()
const router = useRouter()
const auth = authStore()
const accessProfile = accessProfileStore()

const username = ref('')
const password = ref('')

/**
 * Signs in and opens the experience of the person's role.
 *
 * When they reached this screen from a protected path, that path is honoured instead of the
 * landing path of the role, so a shared link still works after signing in.
 */
async function submit() {
  if (!(await auth.signIn(username.value, password.value))) {
    password.value = ''
    return
  }

  const requested = typeof route.query.redirect === 'string' ? route.query.redirect : null
  await router.push(requested ?? accessProfile.landingPath)
}
</script>

<template>
  <form class="sign-in" @submit.prevent="submit">
    <p class="sign-in-eyebrow">{{ $t('access.signIn.eyebrow') }}</p>
    <h1 class="sign-in-title">{{ $t('access.signIn.title') }}</h1>
    <p class="sign-in-description">{{ $t('access.signIn.description') }}</p>

    <label class="sign-in-field">
      <span>{{ $t('access.signIn.username') }}</span>
      <InputText
          v-model="username"
          autocomplete="username"
          :disabled="auth.working"
          required
      />
    </label>

    <label class="sign-in-field">
      <span>{{ $t('access.signIn.password') }}</span>
      <Password
          v-model="password"
          :feedback="false"
          toggle-mask
          autocomplete="current-password"
          :disabled="auth.working"
          required
      />
    </label>

    <p v-if="auth.error" class="sign-in-error" role="alert">
      {{ $t(`access.signIn.errors.${auth.error}`) }}
    </p>

    <Button
        type="submit"
        class="sign-in-submit"
        :label="auth.working ? $t('access.signIn.submitting') : $t('access.signIn.submit')"
        :loading="auth.working"
        :disabled="auth.working || !username || !password"
    />
  </form>
</template>

<style scoped>
.sign-in {
  display: flex;
  flex-direction: column;
}

.sign-in-eyebrow {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: var(--rumbo-teal);
}

.sign-in-title {
  margin: 0.4rem 0 0;
  font-size: 1.8rem;
  color: var(--rumbo-green-900);
}

.sign-in-description {
  margin: 0.6rem 0 1.75rem;
  color: var(--rumbo-muted);
  line-height: 1.55;
}

.sign-in-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 1rem;
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--rumbo-green-900);
}

.sign-in-field :deep(.p-password),
.sign-in-field :deep(.p-password-input),
.sign-in-field :deep(.p-inputtext) {
  width: 100%;
}

.sign-in-error {
  margin: 0 0 1rem;
  color: #dc2626;
  font-size: 0.875rem;
  line-height: 1.45;
}

.sign-in-submit {
  margin-top: 0.25rem;
}
</style>