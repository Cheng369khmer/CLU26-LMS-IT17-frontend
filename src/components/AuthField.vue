<script setup>
import { ref } from 'vue'

defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, required: true },
  id: { type: String, required: true },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  autocomplete: { type: String, default: 'off' },
  inputmode: { type: String, default: undefined },
  error: { type: String, default: '' }, // red border + message
  invalid: { type: Boolean, default: false }, // red border only
  valid: { type: Boolean, default: false }, // green border + check
  disabled: { type: Boolean, default: false },
})
defineEmits(['update:modelValue'])

const show = ref(false)
</script>

<template>
  <div class="field">
    <label :for="id" class="field__label">{{ label }}</label>

    <div class="field__box" :class="{ 'is-error': error || invalid, 'is-valid': valid && !error && !invalid }">
      <input
        :id="id"
        class="field__input"
        :type="type === 'password' && show ? 'text' : type"
        :value="modelValue"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :inputmode="inputmode"
        :disabled="disabled"
        :aria-invalid="!!(error || invalid)"
        @input="$emit('update:modelValue', $event.target.value)"
      />

      <button
        v-if="type === 'password'"
        type="button"
        class="field__eye"
        :aria-label="show ? 'Hide password' : 'Show password'"
        @click="show = !show"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <ellipse cx="12" cy="12" rx="9" ry="6" />
          <circle cx="12" cy="12" r="2.5" />
          <path v-if="show" d="M4 4l16 16" />
        </svg>
      </button>

      <svg v-if="valid && !error && !invalid" class="field__check" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0F9D6B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 12.5l4.5 4.5L19 7" />
      </svg>
    </div>

    <p v-if="error" class="field__error">{{ error }}</p>
    <slot name="after" />
  </div>
</template>

<style scoped>
.field { margin-bottom: 16px; }
.field__label { display: block; margin-bottom: 8px; font-size: 13px; font-weight: 600; color: #1f1a17; }
.field__box {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 46px;
  padding: 0 14px 0 16px;
  background: #fff;
  border: 1.5px solid #e4ddd4;
  border-radius: 10px;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.field__box:focus-within { border-color: #7a1520; box-shadow: 0 0 0 3px rgba(122, 21, 32, 0.12); }
.field__box.is-error { background: #fdecec; border-color: #c62828; }
.field__box.is-error:focus-within { box-shadow: 0 0 0 3px rgba(198, 40, 40, 0.15); }
.field__box.is-valid { border-color: #0f9d6b; }
.field__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  background: transparent;
  border: 0;
  outline: 0;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  color: #1f1a17;
}
.field__input::placeholder { color: #a79f97; }
.field__eye { display: inline-flex; padding: 2px; background: none; border: 0; color: #7a716a; cursor: pointer; }
.field__eye:hover { color: #1f1a17; }
.field__check { flex: none; }
.field__error { margin: 6px 0 0; font-size: 12px; font-weight: 500; color: #c62828; }
</style>
