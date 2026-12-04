<script setup>
import { ref } from 'vue'
import LanguageSwitcher from '../components/language-switcher.vue'
import SignInForm from '@/bounded-contexts/identity-and-access-management/presentation/components/sign-in-form.vue'
import RegisterForm from '@/bounded-contexts/identity-and-access-management/presentation/components/register-form.vue'
import authStore from '@/bounded-contexts/identity-and-access-management/application/auth.store.js'

const auth = authStore()

/** @type {import('vue').Ref<'signIn'|'register'>} Which of the two forms is shown. */
const mode = ref('signIn')

/** Swaps forms, forgetting the error of the one being left so it does not show on the other. */
function switchTo(next) {
  auth.error = null
  mode.value = next
}
</script>

<template>
  <div class="access-screen">
    <section class="access-brand">
      <RouterLink to="/access" class="access-logo" aria-label="Rumbo">
        <img src="../../../../public/assets/rumbo-logo.png" alt="">
        <span>Rumbo</span>
      </RouterLink>
      <p class="access-tagline">{{ $t('access.tagline') }}</p>
      <span class="access-orb access-orb--one" aria-hidden="true"></span>
      <span class="access-orb access-orb--two" aria-hidden="true"></span>
      <p class="access-copyright">{{ $t('access.copyright') }}</p>
    </section>

    <section class="access-panel">
      <div class="access-panel-top">
        <LanguageSwitcher />
      </div>

      <div class="access-panel-body">
        <SignInForm v-if="mode === 'signIn'" />
        <RegisterForm v-else />

        <p class="access-switch">
          <template v-if="mode === 'signIn'">
            {{ $t('access.switch.noAccount') }}
            <button type="button" @click="switchTo('register')">{{ $t('access.switch.toRegister') }}</button>
          </template>
          <template v-else>
            {{ $t('access.switch.haveAccount') }}
            <button type="button" @click="switchTo('signIn')">{{ $t('access.switch.toSignIn') }}</button>
          </template>
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.access-screen {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 100vh;
}

.access-brand {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.5rem;
  padding: 3rem;
  background: var(--rumbo-green-900);
  color: #ffffff;
}

.access-logo {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 1.15rem;
  font-weight: 600;
  position: relative;
  z-index: 1;
}

.access-logo img {
  width: 2rem;
  height: 2rem;
  object-fit: contain;
}

.access-tagline {
  position: relative;
  z-index: 1;
  margin: 0;
  max-width: 12ch;
  font-size: clamp(2rem, 4vw, 3.25rem);
  font-weight: 700;
  line-height: 1.1;
}

.access-orb {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.access-orb--one {
  width: 18rem;
  height: 18rem;
  top: -4rem;
  right: -5rem;
  background: rgba(61, 187, 159, 0.28);
}

.access-orb--two {
  width: 26rem;
  height: 26rem;
  bottom: -12rem;
  left: -8rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.access-copyright {
  position: relative;
  z-index: 1;
  margin: auto 0 0;
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.6);
}

.access-panel {
  display: flex;
  flex-direction: column;
  padding: 2rem;
  background: var(--rumbo-surface);
}

.access-panel-top {
  display: flex;
  justify-content: flex-end;
}

.access-panel-body {
  margin: auto 0;
  max-width: 28rem;
  width: 100%;
  align-self: center;
}

.access-switch {
  margin: 1.5rem 0 0;
  text-align: center;
  font-size: 0.9rem;
  color: var(--rumbo-muted);
}

.access-switch button {
  padding: 0;
  border: 0;
  background: none;
  color: var(--rumbo-teal);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.access-switch button:hover,
.access-switch button:focus-visible {
  text-decoration: underline;
}

@media (max-width: 860px) {
  .access-screen {
    grid-template-columns: 1fr;
  }

  .access-brand {
    padding: 2rem 1rem;
    min-height: 14rem;
  }

  .access-panel {
    padding: 1.5rem 1rem;
  }
}
</style>