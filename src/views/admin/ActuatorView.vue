<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Kelola Aktuator</h1>
        <p class="text-gray-500">Tambah, ubah, atau hapus masing-masing aktuator.</p>
      </div>
      <div class="flex items-center space-x-4">
        <button
          @click="openAddModal"
          class="px-4 py-2 font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90"
        >
          Tambah Aktuator Baru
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
              Nama
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Tipe
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Lokasi
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Pin Relay
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Durasi Maks (mnt)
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
            <td colspan="6" class="text-center py-10 text-gray-500">Memuat aktuator...</td>
          </tr>
          <tr v-else-if="errorMessage">
            <td colspan="6" class="text-center py-10 text-red-500">{{ errorMessage }}</td>
          </tr>
          <tr v-else-if="actuators.length === 0">
            <td colspan="6" class="text-center py-10 text-gray-500">
              Tidak ada aktuator yang ditemukan.
            </td>
          </tr>
          <tr v-for="actuator in actuators" :key="actuator.id">
            <td class="px-6 py-4 whitespace-nowrap font-medium">{{ actuator.name }}</td>
            <td class="px-6 py-4 whitespace-nowrap">
              {{ getTypeNameById(actuator.actuatorTypeId) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              {{ getLocationNameById(actuator.bedLocationId) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">{{ actuator.relayPin }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ actuator.maxDuration }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <a
                href="#"
                @click.prevent="openEditModal(actuator)"
                class="text-indigo-600 hover:text-indigo-900"
                >Ubah</a
              >
              <a
                href="#"
                @click.prevent="openDeleteModal(actuator)"
                class="ml-4 text-red-600 hover:text-red-900"
                >Hapus</a
              >
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex justify-between items-center mt-4" v-if="pagination.lastPage > 1">
      <span class="text-sm text-gray-700">
        Menampilkan halaman {{ pagination.currentPage }} dari {{ pagination.lastPage }}
      </span>
      <div>
        <button
          @click="changePage(pagination.currentPage - 1)"
          :disabled="pagination.currentPage <= 1"
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50"
        >
          Sebelumnya
        </button>
        <button
          @click="changePage(pagination.currentPage + 1)"
          :disabled="pagination.currentPage >= pagination.lastPage"
          class="ml-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50"
        >
          Berikutnya
        </button>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div
      v-if="isModalOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
        <h2 class="text-2xl font-bold mb-6">
          {{ modalMode === 'add' ? 'Tambah Aktuator Baru' : 'Ubah Aktuator' }}
        </h2>
        <div
          v-if="modalErrorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ modalErrorMessage }}</span>
        </div>
        <form @submit.prevent="saveActuator">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="mb-4">
              <label for="name" class="block text-sm font-medium text-gray-700">Nama *</label>
              <input
                type="text"
                id="name"
                v-model="currentActuator.name"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                required
              />
            </div>
            <div class="mb-4" v-if="modalMode === 'edit'">
              <label for="slug" class="block text-sm font-medium text-gray-700">Slug</label>
              <input
                type="text"
                id="slug"
                v-model="currentActuator.slug"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div class="mb-4">
              <label for="actuatorTypeId" class="block text-sm font-medium text-gray-700"
                >Tipe Aktuator *</label
              >
              <select
                id="actuatorTypeId"
                v-model="currentActuator.actuatorTypeId"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                required
              >
                <option disabled value="">Pilih tipe</option>
                <option v-for="type in actuatorTypes" :key="type.id" :value="type.id">
                  {{ type.typeName }}
                </option>
              </select>
            </div>
            <div class="mb-4">
              <label for="bedLocationId" class="block text-sm font-medium text-gray-700"
                >Lokasi Bedengan</label
              >
              <select
                id="bedLocationId"
                v-model="currentActuator.bedLocationId"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              >
                <option :value="null">-- Tanpa Lokasi (Global) --</option>
                <option v-for="loc in bedLocations" :key="loc.id" :value="loc.id">
                  {{ loc.name }}
                </option>
              </select>
            </div>
            <div class="mb-4">
              <label for="relayPin" class="block text-sm font-medium text-gray-700"
                >Pin Relay *</label
              >
              <input
                type="text"
                id="relayPin"
                v-model="currentActuator.relayPin"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                required
              />
            </div>
            <div class="mb-4">
              <label for="maxDuration" class="block text-sm font-medium text-gray-700"
                >Durasi Maks (menit)</label
              >
              <input
                type="number"
                id="maxDuration"
                v-model="currentActuator.maxDuration"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
          <div class="flex justify-end space-x-4 mt-4">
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

    <!-- Delete Confirmation Modal -->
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
        <p>Apakah Anda yakin ingin menghapus aktuator "{{ actuatorToDelete?.name }}"?</p>
        <div class="flex justify-end space-x-4 mt-6">
          <button
            @click="closeDeleteModal"
            class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          >
            Batal
          </button>
          <button
            @click="deleteActuator"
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

// --- STATE MANAGEMENT ---
const actuators = ref([])
const actuatorTypes = ref([])
const bedLocations = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const errorMessage = ref('')
const modalErrorMessage = ref('')

const pagination = ref({
  currentPage: 1,
  limit: 10,
  lastPage: 1,
})

// Modal state
const isModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const modalMode = ref('add')
const currentActuator = ref({})
const actuatorToDelete = ref(null)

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
const fetchAllData = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const params = new URLSearchParams({
      page: pagination.value.currentPage,
      limit: pagination.value.limit,
    })
    const [actuatorsResult, typesResult, locationsResult] = await Promise.all([
      apiFetch(`/actuators?${params.toString()}`),
      apiFetch('/actuator-types'),
      apiFetch('/bed-locations'),
    ])

    actuators.value = actuatorsResult.data
    pagination.value.lastPage = actuatorsResult.lastPage
    pagination.value.currentPage = actuatorsResult.page

    actuatorTypes.value = typesResult.data
    bedLocations.value = locationsResult.data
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

// --- CRUD OPERATIONS ---
const saveActuator = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/actuators/${currentActuator.value.id}` : '/actuators'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = {
    name: currentActuator.value.name,
    actuatorTypeId: currentActuator.value.actuatorTypeId,
    bedLocationId: currentActuator.value.bedLocationId || null,
    relayPin: String(currentActuator.value.relayPin).trim(),
    maxDuration: currentActuator.value.maxDuration,
  }

  if (isEditing) {
    payload.slug = currentActuator.value.slug
  }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    fetchAllData()
  } catch (error) {
    setModalError(error)
  } finally {
    isSaving.value = false
  }
}

const deleteActuator = async () => {
  if (!actuatorToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/actuators/${actuatorToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    fetchAllData()
  } catch (error) {
    setModalError(error)
  } finally {
    isSaving.value = false
  }
}

// --- MODAL HANDLERS ---
const openAddModal = () => {
  modalErrorMessage.value = ''
  modalMode.value = 'add'
  currentActuator.value = {
    name: '',
    actuatorTypeId: '',
    bedLocationId: null,
    relayPin: '',
    maxDuration: 10,
  }
  isModalOpen.value = true
}

const openEditModal = (actuator) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'
  currentActuator.value = { ...actuator }
  isModalOpen.value = true
}

const openDeleteModal = (actuator) => {
  modalErrorMessage.value = ''
  actuatorToDelete.value = actuator
  isDeleteModalOpen.value = true
}

const closeModal = () => (isModalOpen.value = false)
const closeDeleteModal = () => (isDeleteModalOpen.value = false)

// --- PAGINATION ---
const changePage = (page) => {
  if (page > 0 && page <= pagination.value.lastPage) {
    pagination.value.currentPage = page
    fetchAllData()
  }
}

// --- HELPERS ---
const getTypeNameById = (id) => {
  const type = actuatorTypes.value.find((t) => t.id === id)
  return type ? type.typeName : 'N/A'
}

const getLocationNameById = (id) => {
  if (!id) return 'Global'
  const loc = bedLocations.value.find((l) => l.id === id)
  return loc ? loc.name : 'N/A'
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
  fetchAllData()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>
