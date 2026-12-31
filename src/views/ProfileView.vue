<template>
  <div>
    <PageHeader
      title="Manajemen Profil"
      subtitle="Perbarui informasi profil dan kelola kata sandi Anda."
    />

    <!-- Loading / Error States -->
    <div v-if="isLoading" class="grid gap-6 lg:grid-cols-2" role="status">
      <span class="sr-only">Memuat profil...</span>
      <div v-for="card in 2" :key="card" class="card space-y-4">
        <div class="skeleton h-6 w-40" />
        <div v-for="field in 3" :key="field" class="skeleton h-10" />
      </div>
    </div>
    <AlertBox v-else-if="pageErrorMessage" :retry="fetchProfile">{{ pageErrorMessage }}</AlertBox>

    <!-- Profile Forms Grid -->
    <div v-else class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <!-- Profile Information Card -->
      <div class="card min-w-0">
        <h2 class="card-title mb-4">Informasi Profil</h2>
        <AlertBox v-if="profileError" class="mb-4">{{ profileError }}</AlertBox>
        <form @submit.prevent="updateProfile">
          <div class="mb-4">
            <label for="fullname" class="label">Nama Lengkap</label>
            <input
              type="text"
              id="fullname"
              v-model="profile.fullname"
              autocomplete="name"
              class="input"
            />
          </div>
          <div class="mb-4">
            <label for="username" class="label">Nama Pengguna</label>
            <input
              type="text"
              id="username"
              v-model="profile.username"
              autocomplete="username"
              class="input"
            />
          </div>
          <div class="mb-6">
            <label for="email" class="label">Email</label>
            <input
              type="email"
              id="email"
              v-model="profile.email"
              autocomplete="email"
              class="input"
            />
          </div>
          <div v-if="emailChanged" class="mb-6">
            <label for="emailPassword" class="label">Kata Sandi Saat Ini</label>
            <PasswordInput
              id="emailPassword"
              v-model="emailPassword"
              autocomplete="current-password"
              aria-describedby="emailPasswordHint"
              required
            />
            <p id="emailPasswordHint" class="hint">
              Diperlukan untuk mengganti email. Belum punya kata sandi?
              <RouterLink to="/forgot-password" class="font-bold hover:text-brand-primary"
                >Buat di sini</RouterLink
              >.
            </p>
          </div>
          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="isSavingProfile"
              class="btn btn-primary w-full sm:w-auto"
            >
              {{ isSavingProfile ? 'Menyimpan...' : 'Simpan Profil' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Change Password Card -->
      <div class="card min-w-0">
        <h2 class="card-title mb-4">Ubah Kata Sandi</h2>
        <AlertBox v-if="passwordError" class="mb-4">{{ passwordError }}</AlertBox>
        <form @submit.prevent="changePassword">
          <div class="mb-4">
            <label for="currentPassword" class="label">Kata Sandi Saat Ini</label>
            <PasswordInput
              id="currentPassword"
              v-model="passwordForm.currentPassword"
              autocomplete="current-password"
              required
            />
          </div>
          <div class="mb-4">
            <label for="newPassword" class="label">Kata Sandi Baru</label>
            <PasswordInput
              id="newPassword"
              v-model="passwordForm.newPassword"
              autocomplete="new-password"
              minlength="8"
              aria-describedby="newPasswordHint"
              required
            />
            <p id="newPasswordHint" class="hint">Minimal 8 karakter.</p>
          </div>
          <div class="mb-6">
            <label for="confirmNewPassword" class="label">Konfirmasi Kata Sandi Baru</label>
            <PasswordInput
              id="confirmNewPassword"
              v-model="passwordForm.confirmNewPassword"
              autocomplete="new-password"
              :aria-invalid="mismatch"
              :aria-describedby="mismatch ? 'confirmationError' : undefined"
              required
            />
            <p
              v-if="mismatch"
              id="confirmationError"
              class="mt-1 text-sm text-red-700"
              role="alert"
            >
              Kata sandi baru tidak cocok.
            </p>
          </div>
          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="isSavingPassword"
              class="btn btn-primary w-full sm:w-auto"
            >
              {{ isSavingPassword ? 'Menyimpan...' : 'Ubah Kata Sandi' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import AlertBox from '@/components/ui/AlertBox.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import PasswordInput from '@/components/ui/PasswordInput.vue'
import { request } from '@/lib/api'
import { toast } from '@/lib/toast'

// --- STATE MANAGEMENT ---
const isLoading = ref(true)
const isSavingProfile = ref(false)
const isSavingPassword = ref(false)
const pageErrorMessage = ref('')
const profileError = ref('')
const passwordError = ref('')
const mismatch = ref(false)
const originalProfile = ref({})
const profile = ref({ fullname: '', username: '', email: '' })
const emailPassword = ref('')
const emailChanged = computed(() => profile.value.email !== originalProfile.value.email)
const passwordForm = ref({ currentPassword: '', newPassword: '', confirmNewPassword: '' })

// --- DATA FETCHING ---
const fetchProfile = async () => {
  isLoading.value = true
  pageErrorMessage.value = ''
  try {
    const meResult = await request('/auth/me')
    const username = meResult.data.username

    if (!username) {
      throw new Error('Tidak dapat menentukan pengguna saat ini.')
    }

    const profileResult = await request(`/api/profiles`)
    originalProfile.value = { ...profileResult.profile }
    profile.value = { ...profileResult.profile }
  } catch (error) {
    pageErrorMessage.value = error.message
    console.error('Gagal mengambil data profil:', error)
  } finally {
    isLoading.value = false
  }
}

// --- PROFILE UPDATE ---
const updateProfile = async () => {
  isSavingProfile.value = true
  profileError.value = ''
  const payload = {}
  if (profile.value.fullname !== originalProfile.value.fullname)
    payload.fullname = profile.value.fullname
  if (profile.value.username !== originalProfile.value.username)
    payload.username = profile.value.username
  if (emailChanged.value) {
    payload.email = profile.value.email
    payload.currentPassword = emailPassword.value
  }

  if (Object.keys(payload).length === 0) {
    toast('Tidak ada perubahan untuk disimpan.', 'error')
    isSavingProfile.value = false
    return
  }

  try {
    const result = await request(`/api/profiles`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
    originalProfile.value = { ...result.profile }
    profile.value = { ...result.profile }
    emailPassword.value = ''
    toast('Profil berhasil diperbarui!')
  } catch (error) {
    profileError.value = error.message
  } finally {
    isSavingProfile.value = false
  }
}

// --- PASSWORD CHANGE ---
const changePassword = async () => {
  passwordError.value = ''
  mismatch.value = passwordForm.value.newPassword !== passwordForm.value.confirmNewPassword
  if (mismatch.value) return
  isSavingPassword.value = true
  try {
    await request('/api/profiles/change-password', {
      method: 'POST',
      body: JSON.stringify(passwordForm.value),
    })
    toast('Kata sandi berhasil diubah!')
    passwordForm.value = { currentPassword: '', newPassword: '', confirmNewPassword: '' }
  } catch (error) {
    passwordError.value = error.message
  } finally {
    isSavingPassword.value = false
  }
}

// --- LIFECYCLE ---
onMounted(fetchProfile)
</script>
