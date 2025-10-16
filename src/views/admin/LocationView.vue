<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Manajemen Lokasi</h1>
        <p class="text-gray-500">Lihat, tambah, dan kelola semua data lokasi greenhouse.</p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <div class="flex justify-end items-center mb-6">
      <button
        @click="openAddModal"
        class="px-4 py-2 font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90"
      >
        Tambah Lokasi Baru
      </button>
    </div>

    <!-- Tabel Data -->
    <div class="bg-white rounded-xl shadow-md overflow-hidden">
      <table class="min-w-full">
        <thead class="bg-gray-50">
          <tr>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Nama Publik
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Alamat
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Koordinat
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
            <td colspan="4" class="text-center py-10 text-gray-500">Memuat data lokasi...</td>
          </tr>
          <tr v-else-if="errorMessage">
            <td colspan="4" class="text-center py-10 text-red-500">{{ errorMessage }}</td>
          </tr>
          <tr v-else-if="locations.length === 0">
            <td colspan="4" class="text-center py-10 text-gray-500">
              Tidak ada lokasi yang ditemukan.
            </td>
          </tr>
          <tr v-for="loc in locations" :key="loc.id">
            <td class="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
              {{ loc.publicName }}
            </td>
            <td class="px-6 py-4 text-sm text-gray-600">{{ loc.address }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ loc.latitude }}, {{ loc.longitude }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <a
                href="#"
                @click.prevent="openEditModal(loc)"
                class="text-indigo-600 hover:text-indigo-900"
                >Ubah</a
              >
              <a
                href="#"
                @click.prevent="openDeleteModal(loc)"
                class="ml-4 text-red-600 hover:text-red-900"
                >Hapus</a
              >
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Tambah/Ubah -->
    <div
      v-if="isModalOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
        <h2 class="text-2xl font-bold mb-6">
          {{ modalMode === 'add' ? 'Tambah Lokasi Baru' : 'Ubah Lokasi' }}
        </h2>
        <div
          v-if="modalErrorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ modalErrorMessage }}</span>
        </div>
        <form @submit.prevent="saveLocation">
          <div class="mb-4">
            <label for="publicName" class="block text-sm font-medium text-gray-700"
              >Nama Publik *</label
            >
            <input
              type="text"
              id="publicName"
              v-model="currentLocation.publicName"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div class="mb-4">
            <label for="address" class="block text-sm font-medium text-gray-700">Alamat</label>
            <textarea
              id="address"
              v-model="currentLocation.address"
              rows="3"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
            ></textarea>
          </div>
          <div class="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label for="latitude" class="block text-sm font-medium text-gray-700"
                >Latitude</label
              >
              <input
                type="text"
                id="latitude"
                v-model="currentLocation.latitude"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label for="longitude" class="block text-sm font-medium text-gray-700"
                >Longitude</label
              >
              <input
                type="text"
                id="longitude"
                v-model="currentLocation.longitude"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
          <div class="flex justify-end space-x-4">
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
              {{ isSaving ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Konfirmasi Hapus -->
    <div
      v-if="isDeleteModalOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
        <h2 class="text-xl font-bold mb-4">Konfirmasi Penghapusan</h2>
        <div
          v-if="modalErrorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ modalErrorMessage }}</span>
        </div>
        <p>Apakah Anda yakin ingin menghapus lokasi "{{ locationToDelete?.publicName }}"?</p>
        <div class="flex justify-end space-x-4 mt-6">
          <button
            @click="closeDeleteModal"
            class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          >
            Batal
          </button>
          <button
            @click="deleteLocation"
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            :disabled="isSaving"
          >
            {{ isSaving ? 'Menghapus...' : 'Hapus' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

// --- State ---
const locations = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const errorMessage = ref('')
const modalErrorMessage = ref('')
const isModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const modalMode = ref('add')
const currentLocation = ref({})
const locationToDelete = ref(null)
const currentTime = ref('')
const currentDate = ref('')
let timeInterval

// --- API Helper ---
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

// --- Data Fetching ---
const fetchLocations = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const result = await apiFetch('/locations')
    locations.value = result.data
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- Error Handling ---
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

// --- CRUD ---
const saveLocation = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/locations/${currentLocation.value.id}` : '/locations'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = { ...currentLocation.value }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    fetchLocations()
  } catch (error) {
    setModalError(error)
  } finally {
    isSaving.value = false
  }
}

const deleteLocation = async () => {
  if (!locationToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/locations/${locationToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    fetchLocations()
  } catch (error) {
    setModalError(error)
  } finally {
    isSaving.value = false
  }
}

// --- Modal Handlers ---
const openAddModal = () => {
  modalErrorMessage.value = ''
  modalMode.value = 'add'
  currentLocation.value = { publicName: '', address: '', latitude: '', longitude: '' }
  isModalOpen.value = true
}

const openEditModal = (loc) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'
  currentLocation.value = { ...loc }
  isModalOpen.value = true
}

const openDeleteModal = (loc) => {
  modalErrorMessage.value = ''
  locationToDelete.value = loc
  isDeleteModalOpen.value = true
}

const closeModal = () => (isModalOpen.value = false)
const closeDeleteModal = () => (isDeleteModalOpen.value = false)

// --- Clock ---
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

// --- Lifecycle ---
onMounted(() => {
  fetchLocations()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => clearInterval(timeInterval))
</script>
```
