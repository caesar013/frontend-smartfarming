<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Manajemen Profil</h1>
        <p class="text-gray-500">Perbarui informasi profil dan kelola kata sandi Anda.</p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <!-- Loading / Error States -->
    <div v-if="isLoading" class="text-center py-20 text-gray-500">Memuat profil...</div>
    <div
      v-else-if="pageErrorMessage"
      class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg"
      role="alert"
    >
      <p class="font-bold">Kesalahan</p>
      <p>{{ pageErrorMessage }}</p>
    </div>

    <!-- Profile Forms Grid -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <!-- Profile Information Card -->
      <div class="bg-white p-6 rounded-xl shadow-md">
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Informasi Profil</h2>
        <div
          v-if="profileError"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ profileError }}</span>
        </div>
        <form @submit.prevent="updateProfile">
          <div class="mb-4">
            <label for="fullname" class="block text-sm font-medium text-gray-700"
              >Nama Lengkap</label
            >
            <input
              type="text"
              id="fullname"
              v-model="profile.fullname"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div class="mb-4">
            <label for="username" class="block text-sm font-medium text-gray-700"
              >Nama Pengguna</label
            >
            <input
              type="text"
              id="username"
              v-model="profile.username"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div class="mb-6">
            <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              id="email"
              v-model="profile.email"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div v-if="emailChanged" class="mb-6">
            <label for="emailPassword" class="block text-sm font-medium text-gray-700"
              >Kata Sandi Saat Ini</label
            >
            <input
              type="password"
              id="emailPassword"
              v-model="emailPassword"
              autocomplete="current-password"
              aria-describedby="emailPasswordHint"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
            <p id="emailPasswordHint" class="mt-1 text-sm text-gray-500">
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
              class="px-4 py-2 font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90 disabled:bg-gray-400"
            >
              {{ isSavingProfile ? 'Menyimpan...' : 'Simpan Profil' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Change Password Card -->
      <div class="bg-white p-6 rounded-xl shadow-md">
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Ubah Kata Sandi</h2>
        <div
          v-if="passwordError"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ passwordError }}</span>
        </div>
        <form @submit.prevent="changePassword">
          <div class="mb-4">
            <label for="currentPassword" class="block text-sm font-medium text-gray-700"
              >Kata Sandi Saat Ini</label
            >
            <input
              type="password"
              id="currentPassword"
              v-model="passwordForm.currentPassword"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div class="mb-4">
            <label for="newPassword" class="block text-sm font-medium text-gray-700"
              >Kata Sandi Baru</label
            >
            <input
              type="password"
              id="newPassword"
              minlength="8"
              v-model="passwordForm.newPassword"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div class="mb-6">
            <label for="confirmNewPassword" class="block text-sm font-medium text-gray-700"
              >Konfirmasi Kata Sandi Baru</label
            >
            <input
              type="password"
              id="confirmNewPassword"
              v-model="passwordForm.confirmNewPassword"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="isSavingPassword"
              class="px-4 py-2 font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90 disabled:bg-gray-400"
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
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import { request } from '@/lib/api'

// --- STATE MANAGEMENT ---
const isLoading = ref(true)
const isSavingProfile = ref(false)
const isSavingPassword = ref(false)
const pageErrorMessage = ref('')
const profileError = ref('')
const passwordError = ref('')
const originalProfile = ref({})
const profile = ref({ fullname: '', username: '', email: '' })
const emailPassword = ref('')
const emailChanged = computed(() => profile.value.email !== originalProfile.value.email)
const passwordForm = ref({ currentPassword: '', newPassword: '', confirmNewPassword: '' })

// Clock state
const currentTime = ref('')
const currentDate = ref('')
let timeInterval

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

// --- ERROR HANDLING ---
const setFormError = (error, type) => {
  let errorMessage
  if (error.errors && Array.isArray(error.errors) && error.errors.length > 0) {
    errorMessage = error.errors.map((e) => e.message).join('; ')
  } else {
    errorMessage = error.message
  }

  if (type === 'profile') {
    profileError.value = errorMessage
    setTimeout(() => {
      profileError.value = ''
    }, 5000)
  } else if (type === 'password') {
    passwordError.value = errorMessage
    setTimeout(() => {
      passwordError.value = ''
    }, 5000)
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
    alert('Tidak ada perubahan untuk disimpan.')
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
    alert('Profil berhasil diperbarui!')
  } catch (error) {
    setFormError(error, 'profile')
  } finally {
    isSavingProfile.value = false
  }
}

// --- PASSWORD CHANGE ---
const changePassword = async () => {
  if (passwordForm.value.newPassword !== passwordForm.value.confirmNewPassword) {
    setFormError({ message: 'Kata sandi baru tidak cocok.' }, 'password')
    return
  }
  isSavingPassword.value = true
  passwordError.value = ''
  try {
    await request('/api/profiles/change-password', {
      method: 'POST',
      body: JSON.stringify(passwordForm.value),
    })
    alert('Kata sandi berhasil diubah!')
    passwordForm.value = { currentPassword: '', newPassword: '', confirmNewPassword: '' }
  } catch (error) {
    setFormError(error, 'password')
  } finally {
    isSavingPassword.value = false
  }
}

// --- CLOCK ---
const updateDateTime = () => {
  const now = new Date()
  currentTime.value =
    now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) +
    ' WIB'
  currentDate.value = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// --- LIFECYCLE ---
onMounted(() => {
  fetchProfile()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>
