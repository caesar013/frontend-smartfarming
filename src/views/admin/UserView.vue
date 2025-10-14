<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Manajemen Pengguna</h1>
        <p class="text-gray-500">Lihat, kelola, dan undang pengguna baru.</p>
      </div>
      <div class="flex items-center space-x-4">
        <button
          @click="openInviteModal"
          class="px-4 py-2 font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90"
        >
          Undang Pengguna Baru
        </button>
        <div class="text-right">
          <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
          <p class="text-gray-500">{{ currentDate }}</p>
        </div>
      </div>
    </div>

    <!-- Data Table -->
    <div class="bg-white rounded-xl shadow-md overflow-hidden">
      <table class="min-w-full">
        <thead class="bg-gray-50">
          <tr>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Pengguna
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Nama Pengguna
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Peran
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Status
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Aksi
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr v-if="isLoading">
            <td colspan="5" class="text-center py-10 text-gray-500">Memuat pengguna...</td>
          </tr>
          <tr v-else-if="errorMessage">
            <td colspan="5" class="text-center py-10 text-red-500">{{ errorMessage }}</td>
          </tr>
          <tr v-else-if="users.length === 0">
            <td colspan="5" class="text-center py-10 text-gray-500">
              Tidak ada pengguna lain yang ditemukan.
            </td>
          </tr>
          <tr v-for="user in users" :key="user.id">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="flex items-center">
                <div class="flex-shrink-0 h-10 w-10">
                  <img
                    class="h-10 w-10 rounded-full object-cover"
                    :src="user.avatar || defaultAvatar"
                    alt="Avatar Pengguna"
                  />
                </div>
                <div class="ml-4">
                  <div class="text-sm font-medium text-gray-900">{{ user.fullname }}</div>
                  <div class="text-sm text-gray-500">{{ user.email }}</div>
                </div>
              </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ user.username }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ user.role.name }}</td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span
                :class="[
                  'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                  user.is_ban ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800',
                ]"
              >
                {{ user.is_ban ? 'Diblokir' : 'Aktif' }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <button @click="openManageModal(user)" class="text-indigo-600 hover:text-indigo-900">
                Kelola
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Management Modal -->
    <div
      v-if="isModalOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
        <h2 class="text-2xl font-bold mb-6">Kelola Pengguna: {{ currentUser.fullname }}</h2>
        <div
          v-if="modalErrorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ modalErrorMessage }}</span>
        </div>
        <form @submit.prevent="saveChanges">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700">Nama Lengkap</label>
              <input
                type="text"
                v-model="currentUser.fullname"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700">Nama Pengguna</label>
              <input
                type="text"
                v-model="currentUser.username"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                v-model="currentUser.email"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700">Peran</label>
              <select
                v-model="currentUser.urole_id"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              >
                <option v-for="role in roles" :key="role.id" :value="role.id">
                  {{ role.name }}
                </option>
              </select>
            </div>
          </div>
          <div class="mt-4 flex items-center justify-between">
            <label class="flex items-center">
              <input
                type="checkbox"
                v-model="currentUser.is_ban"
                class="form-checkbox h-5 w-5 text-red-600 rounded"
              />
              <span class="ml-2 text-gray-700">Telah Diblokir</span>
            </label>
          </div>
          <div class="flex justify-end space-x-4 mt-8">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              Batal
            </button>
            <button
              type="submit"
              class="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-opacity-90"
              :disabled="isSaving"
            >
              {{ isSaving ? 'Menyimpan...' : 'Simpan Perubahan' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Invite User Modal -->
    <div
      v-if="isInviteModalOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
        <h2 class="text-2xl font-bold mb-6">Undang Pengguna Baru</h2>
        <div
          v-if="modalErrorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ modalErrorMessage }}</span>
        </div>
        <form @submit.prevent="inviteUser">
          <div class="mb-4">
            <label for="invite-fullname" class="block text-sm font-medium text-gray-700"
              >Nama Lengkap *</label
            >
            <input
              type="text"
              id="invite-fullname"
              v-model="inviteForm.fullname"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div class="mb-4">
            <label for="invite-username" class="block text-sm font-medium text-gray-700"
              >Nama Pengguna *</label
            >
            <input
              type="text"
              id="invite-username"
              v-model="inviteForm.username"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div class="mb-6">
            <label for="invite-email" class="block text-sm font-medium text-gray-700"
              >Email *</label
            >
            <input
              type="email"
              id="invite-email"
              v-model="inviteForm.email"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div class="flex justify-end space-x-4">
            <button
              type="button"
              @click="closeInviteModal"
              class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              Batal
            </button>
            <button
              type="submit"
              class="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-opacity-90"
              :disabled="isInviting"
            >
              {{ isInviting ? 'Mengirim Undangan...' : 'Kirim Undangan' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import defaultAvatar from '@/assets/profile.png'

// --- STATE MANAGEMENT ---
const users = ref([])
const roles = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const errorMessage = ref('')
const modalErrorMessage = ref('')

// Modal State
const isModalOpen = ref(false)
const currentUser = ref({})
const originalUser = ref({})

// Invite Modal State
const isInviteModalOpen = ref(false)
const isInviting = ref(false)
const inviteForm = ref({ fullname: '', username: '', email: '' })

// Clock state
const currentTime = ref('')
const currentDate = ref('')
let timeInterval

// --- API HELPER ---
const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('authToken')
  if (!token) {
    errorMessage.value = 'Kesalahan autentikasi.'
    return null
  }
  const response = await fetch(`${import.meta.env.VITE_API_URL}/api${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  if (!response.ok) {
    const errorData = await response.json()
    const error = new Error(errorData.message || `Permintaan API gagal: ${response.statusText}`)
    error.errors = errorData.errors
    throw error
  }
  if (response.status === 204) return null
  return response.json()
}

// --- DATA FETCHING ---
const fetchInitialData = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const [usersResult, rolesResult] = await Promise.all([
      apiFetch('/admin/users'),
      apiFetch('/roles'),
    ])

    const loggedInUserId = localStorage.getItem('userId')
    if (loggedInUserId) {
      users.value = usersResult.data.filter((user) => user.id !== loggedInUserId)
    } else {
      users.value = usersResult.data
    }

    roles.value = rolesResult.data
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- ERROR HANDLING ---
const setModalError = (error) => {
  if (error.errors && Array.isArray(error.errors) && error.errors.length > 0) {
    modalErrorMessage.value = error.errors.map((e) => e.message).join('; ')
  } else {
    modalErrorMessage.value = error.message
  }
  setTimeout(() => {
    modalErrorMessage.value = ''
  }, 5000)
}

// --- MODAL AND CRUD LOGIC ---
const openManageModal = (user) => {
  modalErrorMessage.value = ''
  originalUser.value = { ...user }
  currentUser.value = { ...user }
  isModalOpen.value = true
}

const closeModal = () => {
  isModalOpen.value = false
}

const saveChanges = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const updatePromises = []

  const profilePayload = {}
  if (currentUser.value.fullname !== originalUser.value.fullname)
    profilePayload.fullname = currentUser.value.fullname
  if (currentUser.value.username !== originalUser.value.username)
    profilePayload.username = currentUser.value.username
  if (currentUser.value.email !== originalUser.value.email)
    profilePayload.email = currentUser.value.email
  if (currentUser.value.urole_id !== originalUser.value.urole_id)
    profilePayload.urole_id = currentUser.value.urole_id

  if (Object.keys(profilePayload).length > 0) {
    updatePromises.push(
      apiFetch(`/admin/users/${originalUser.value.username}`, {
        method: 'PATCH',
        body: JSON.stringify(profilePayload),
      }),
    )
  }

  if (currentUser.value.is_ban !== originalUser.value.is_ban) {
    updatePromises.push(
      apiFetch(`/admin/users/${originalUser.value.username}/ban`, {
        method: 'PATCH',
        body: JSON.stringify({ is_ban: currentUser.value.is_ban }),
      }),
    )
  }

  if (updatePromises.length === 0) {
    alert('Tidak ada perubahan untuk disimpan.')
    isSaving.value = false
    return
  }

  try {
    await Promise.all(updatePromises)
    alert('Pengguna berhasil diperbarui!')
    closeModal()
    fetchInitialData()
  } catch (error) {
    setModalError(error)
  } finally {
    isSaving.value = false
  }
}

// Invite User Logic
const openInviteModal = () => {
  modalErrorMessage.value = ''
  inviteForm.value = { fullname: '', username: '', email: '' }
  isInviteModalOpen.value = true
}

const closeInviteModal = () => {
  isInviteModalOpen.value = false
}

const inviteUser = async () => {
  isInviting.value = true
  modalErrorMessage.value = ''
  try {
    const payload = {
      ...inviteForm.value,
      frontend_url: import.meta.env.VITE_FRONTEND_URL,
    }
    await apiFetch('/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    alert('Undangan berhasil dikirim!')
    closeInviteModal()
    fetchInitialData()
  } catch (error) {
    setModalError(error)
  } finally {
    isInviting.value = false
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
  fetchInitialData()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>
