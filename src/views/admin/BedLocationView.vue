<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Manajemen Bedengan</h1>
        <p class="text-gray-500">Tambah, ubah, atau hapus data master untuk lokasi bedengan.</p>
      </div>
      <div class="flex items-center space-x-4">
        <button
          @click="openAddModal"
          class="px-4 py-2 font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90"
        >
          Tambah Bedengan Baru
        </button>
        <div class="text-right">
          <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
          <p class="text-gray-500">{{ currentDate }}</p>
        </div>
      </div>
    </div>

    <!-- Tabel Data -->
    <div class="bg-white rounded-xl shadow-md overflow-hidden">
      <table class="min-w-full">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Nama Bedengan
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Lokasi Utama
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Deskripsi
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr v-if="isLoading">
            <td colspan="4" class="text-center py-10 text-gray-500">Memuat data bedengan...</td>
          </tr>
          <tr v-else-if="errorMessage">
            <td colspan="4" class="text-center py-10 text-red-500">{{ errorMessage }}</td>
          </tr>
          <tr v-else-if="beds.length === 0">
            <td colspan="4" class="text-center py-10 text-gray-500">
              Tidak ada bedengan yang ditemukan.
            </td>
          </tr>
          <tr v-for="bed in beds" :key="bed.id">
            <td class="px-6 py-4 whitespace-nowrap font-medium">{{ bed.name }}</td>
            <td class="px-6 py-4 text-sm text-gray-600">{{ getLocationNameById(bed.locationId) }}</td>
            <td class="px-6 py-4 text-sm text-gray-600 max-w-sm truncate">
              {{ bed.description }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <a
                href="#"
                @click.prevent="openEditModal(bed)"
                class="text-indigo-600 hover:text-indigo-900"
                >Ubah</a
              >
              <a
                href="#"
                @click.prevent="openDeleteModal(bed)"
                class="ml-4 text-red-600 hover:text-red-900"
                >Hapus</a
              >
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination Controls -->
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

    <!-- Modal Tambah/Ubah -->
    <div
      v-if="isModalOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
        <h2 class="text-2xl font-bold mb-6">
          {{ modalMode === 'add' ? 'Tambah Bedengan Baru' : 'Ubah Bedengan' }}
        </h2>
        <div
          v-if="modalErrorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ modalErrorMessage }}</span>
        </div>
        <form @submit.prevent="saveBedLocation">
          <div class="mb-4">
            <label for="name" class="block text-sm font-medium text-gray-700">Nama Bedengan *</label>
            <input
              type="text"
              id="name"
              v-model="currentBed.name"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
           <div class="mb-4">
            <label for="locationId" class="block text-sm font-medium text-gray-700">Lokasi Utama *</label>
            <select
              id="locationId"
              v-model="currentBed.locationId"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            >
              <option disabled value="">Pilih lokasi utama</option>
              <option v-for="loc in mainLocations" :key="loc.id" :value="loc.id">
                {{ loc.publicName }}
              </option>
            </select>
          </div>
          <div class="mb-6">
            <label for="description" class="block text-sm font-medium text-gray-700"
              >Deskripsi</label
            >
            <textarea
              id="description"
              v-model="currentBed.description"
              rows="4"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
            ></textarea>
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
        <p>Apakah Anda yakin ingin menghapus bedengan "{{ bedToDelete?.name }}"?</p>
        <div class="flex justify-end space-x-4 mt-6">
          <button
            @click="closeDeleteModal"
            class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          >
            Batal
          </button>
          <button
            @click="deleteBedLocation"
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

const beds = ref([])
const mainLocations = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const errorMessage = ref('')
const modalErrorMessage = ref('')
const pagination = ref({ currentPage: 1, limit: 10, lastPage: 1 })
const isModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const modalMode = ref('add')
const currentBed = ref({})
const bedToDelete = ref(null)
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
    const params = new URLSearchParams({
      page: pagination.value.currentPage,
      limit: pagination.value.limit,
    })

    const [bedsResult, locationsResult] = await Promise.all([
        apiFetch(`/bed-locations?${params.toString()}`),
        apiFetch('/locations') // Fetch all main locations for the dropdown
    ]);

    beds.value = bedsResult.data
    pagination.value.lastPage = bedsResult.lastPage
    pagination.value.currentPage = bedsResult.page

    mainLocations.value = locationsResult.data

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
const saveBedLocation = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/bed-locations/${currentBed.value.id}` : '/bed-locations'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = { ...currentBed.value }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    fetchInitialData()
  } catch (error) {
    setModalError(error)
  } finally {
    isSaving.value = false
  }
}

const deleteBedLocation = async () => {
  if (!bedToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/bed-locations/${bedToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    fetchInitialData()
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
  currentBed.value = { name: '', description: '', locationId: '' }
  isModalOpen.value = true
}

const openEditModal = (bed) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'
  currentBed.value = { ...bed }
  isModalOpen.value = true
}

const openDeleteModal = (bed) => {
  modalErrorMessage.value = ''
  bedToDelete.value = bed
  isDeleteModalOpen.value = true
}

const closeModal = () => (isModalOpen.value = false)
const closeDeleteModal = () => (isDeleteModalOpen.value = false)

// --- PAGINASI ---
const changePage = (page) => {
  if (page > 0 && page <= pagination.value.lastPage) {
    pagination.value.currentPage = page
    fetchInitialData()
  }
}

const getLocationNameById = (id) => {
    const loc = mainLocations.value.find(l => l.id === id);
    return loc ? loc.publicName : 'Tidak Diketahui';
}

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

onUnmounted(() => clearInterval(timeInterval))
</script>

