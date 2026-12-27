<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Manajemen Batch Tanam</h1>
        <p class="text-gray-500">
          Lihat, tambah, dan kelola semua catatan batch tanam untuk setiap jenis tanaman.
        </p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <!-- Filter and Add Button -->
    <div class="flex justify-between items-center mb-6">
      <div class="flex items-center space-x-4">
        <label for="plant-filter" class="text-sm font-medium text-gray-700">Tanaman:</label>
        <select
          id="plant-filter"
          v-model="filters.plantId"
          class="w-48 p-2 border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
        >
          <option value="">Semua Tanaman</option>
          <option v-for="plant in plants" :key="plant.id" :value="plant.id">
            {{ plant.name }}
          </option>
        </select>
      </div>
      <button
        v-if="isAdmin && filters.plantId"
        @click="openAddModal"
        class="px-4 py-2 font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90"
      >
        Tambah Batch Baru untuk {{ selectedPlantName }}
      </button>
    </div>

    <div class="bg-white rounded-xl shadow-md overflow-hidden">
      <table class="min-w-full">
        <thead class="bg-gray-50">
          <tr>
            <th
              v-if="!filters.plantId"
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Nama Tanaman
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Tanggal Tanam
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Lokasi
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Fase & Tugas Saat Ini
            </th>
            <th
              v-if="isAdmin"
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Aksi
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr v-if="isLoading">
            <td :colspan="tableColspan" class="text-center py-10 text-gray-500">Memuat batch...</td>
          </tr>
          <tr v-else-if="errorMessage">
            <td :colspan="tableColspan" class="text-center py-10 text-red-500">
              {{ errorMessage }}
            </td>
          </tr>
          <tr v-else-if="batches.length === 0">
            <td :colspan="tableColspan" class="text-center py-10 text-gray-500">
              Tidak ada batch yang ditemukan.
            </td>
          </tr>
          <tr v-for="batch in batches" :key="batch.id">
            <td
              v-if="!filters.plantId"
              class="px-6 py-4 whitespace-nowrap font-medium text-gray-900"
            >
              {{ batch.plant.name ?? 'Tanaman dihapus' }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">{{ formatDate(batch.plantingDate) }}</td>
            <td class="px-6 py-4">
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="loc in batch.locations"
                  :key="loc.id"
                  class="px-2 py-1 text-xs font-semibold text-gray-700 bg-gray-200 rounded-full"
                >
                  {{ loc.name }}
                </span>
              </div>
            </td>
            <td class="px-6 py-4 align-top">
              <div v-if="batch.dailyStatus">
                <div class="flex items-center space-x-2">
                  <span
                    :class="[
                      'px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full',
                      batch.dailyStatus.stageName === 'Generative'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800',
                    ]"
                  >
                    {{ batch.dailyStatus.stageName }}
                  </span>
                  <span class="text-sm text-gray-500">Hari ke {{ batch.dailyStatus.age }}</span>
                </div>

                <div
                  v-if="batch.dailyStatus.tasks && batch.dailyStatus.tasks.length > 0"
                  class="mt-2 flex flex-col items-start space-y-1"
                >
                  <span
                    v-for="task in batch.dailyStatus.tasks"
                    :key="task.id"
                    class="px-2 py-1 text-xs font-semibold text-gray-700 bg-gray-200 rounded-full"
                  >
                    ✅ {{ task.fertilizer?.name ?? 'Pupuk dihapus' }}: {{ task.amount }}
                    {{ task.unit }}
                  </span>
                </div>

                <div v-else class="text-xs text-gray-500 mt-2">
                  Tidak ada tugas yang dijadwalkan untuk hari ini.
                </div>
              </div>
            </td>
            <td v-if="isAdmin" class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <a
                href="#"
                @click.prevent="openEditModal(batch)"
                class="text-indigo-600 hover:text-indigo-900"
                >Ubah</a
              >
              <a
                href="#"
                @click.prevent="openDeleteModal(batch)"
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


    <!-- Add/Edit Modal -->
    <div
      v-if="isModalOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
        <h2 class="text-2xl font-bold mb-6">
          {{ modalMode === 'add' ? 'Tambah Batch Tanam Baru' : 'Ubah Batch Tanam' }}
        </h2>
        <div
          v-if="modalErrorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ modalErrorMessage }}</span>
        </div>
        <form @submit.prevent="saveBatch">
          <div class="mb-4">
            <label for="plantingDate" class="block text-sm font-medium text-gray-700"
              >Tanggal Tanam *</label
            >
            <input
              type="date"
              id="plantingDate"
              v-model="currentBatch.plantingDate"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div class="mb-4">
            <label for="plant" class="block text-sm font-medium text-gray-700">Tanaman *</label>
            <select
              id="plant"
              v-model="currentBatch.plantId"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            >
              <option disabled value="">Pilih tanaman</option>
              <option v-for="plant in plants" :key="plant.id" :value="plant.id">
                {{ plant.name }}
              </option>
            </select>
          </div>
          <div class="mb-4">
            <label for="bedLocations" class="block text-sm font-medium text-gray-700"
              >Lokasi Bedengan *</label
            >
            <div class="mt-1 p-2 border border-gray-300 rounded-lg">
              <div class="flex flex-wrap gap-2 mb-2" v-if="currentBatch.locationIds.length > 0">
                <span
                  v-for="locId in currentBatch.locationIds"
                  :key="locId"
                  class="flex items-center px-3 py-1 bg-gray-200 text-gray-800 rounded-full text-sm"
                >
                  {{ getLocationNameById(locId) }}
                  <button
                    type="button"
                    @click="removeLocation(locId)"
                    class="ml-2 text-red-500 hover:text-red-700 font-bold"
                  >
                    &times;
                  </button>
                </span>
              </div>
              <select v-model="locationToAdd" class="w-full border-none focus:ring-0">
                <option :value="null" disabled>Tambah lokasi...</option>
                <option v-for="loc in availableLocations" :key="loc.id" :value="loc.id">
                  {{ loc.name }}
                </option>
              </select>
            </div>
          </div>
          <div v-if="modalMode === 'edit'" class="mb-6">
            <label for="harvestDate" class="block text-sm font-medium text-gray-700"
              >Tanggal Panen</label
            >
            <input
              type="date"
              id="harvestDate"
              v-model="currentBatch.harvestDate"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
            />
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
        <p>
          Apakah Anda yakin ingin menghapus batch untuk "{{
            batchToDelete?.plant.name ?? 'Tanaman dihapus'
          }}" yang
          ditanam pada {{ formatDate(batchToDelete?.plantingDate) }}?
        </p>
        <div class="flex justify-end space-x-4 mt-6">
          <button
            @click="closeDeleteModal"
            class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          >
            Batal
          </button>
          <button
            @click="deleteBatch"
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
import { ref, onMounted, watch, computed, onUnmounted } from 'vue'
import { apiFetch } from '@/lib/api'
import { isAdmin } from '@/lib/session'

// --- STATE MANAGEMENT ---
const batches = ref([])
const plants = ref([])
const bedLocations = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const errorMessage = ref('')
const modalErrorMessage = ref('')
const filters = ref({ plantId: '' })
const pagination = ref({ currentPage: 1, limit: 10, lastPage: 1 })
const locationToAdd = ref(null)

// Modal state
const isModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const modalMode = ref('add')
const currentBatch = ref({ plantId: '', plantingDate: '', locationIds: [], harvestDate: null })
const batchToDelete = ref(null)

// Clock state
const currentTime = ref('')
const currentDate = ref('')
let timeInterval

// --- DATA FETCHING ---
const fetchBatches = async () => {
  isLoading.value = true
  errorMessage.value = ''
  const params = new URLSearchParams({
    page: pagination.value.currentPage,
    limit: pagination.value.limit,
  })
  if (filters.value.plantId) params.append('plantId', filters.value.plantId)

  try {
    const result = await apiFetch(`/planting-batches?${params.toString()}`)
    batches.value = result.data
    pagination.value.lastPage = result.meta.last_page
    // The last row of the last page was deleted
    if (pagination.value.currentPage > pagination.value.lastPage) {
      changePage(pagination.value.lastPage)
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

const changePage = (page) => {
  if (page > 0 && page <= pagination.value.lastPage) {
    pagination.value.currentPage = page
    fetchBatches()
  }
}

const fetchPlants = async () => {
  try {
    const result = await apiFetch('/plants')
    plants.value = result.data
  } catch (error) {
    console.error('Gagal mengambil data tanaman:', error)
  }
}

const fetchBedLocations = async () => {
  try {
    const result = await apiFetch('/bed-locations')
    bedLocations.value = result.data
  } catch (error) {
    console.error('Gagal mengambil data lokasi bedengan:', error)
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
const saveBatch = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/planting-batches/${currentBatch.value.id}` : '/planting-batches'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = {
    plantId: currentBatch.value.plantId,
    plantingDate: currentBatch.value.plantingDate,
    locations: currentBatch.value.locationIds,
  }

  if (currentBatch.value.harvestDate) {
    payload.harvestDate = currentBatch.value.harvestDate
  }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    fetchBatches()
  } catch (error) {
    setModalError(error)
  } finally {
    isSaving.value = false
  }
}

const deleteBatch = async () => {
  if (!batchToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/planting-batches/${batchToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    fetchBatches()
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
  currentBatch.value = {
    plantId: filters.value.plantId || '',
    plantingDate: new Date().toLocaleDateString('en-CA'), // YYYY-MM-DD in local time
    locationIds: [],
    harvestDate: null,
  }
  isModalOpen.value = true
}

const openEditModal = async (batch) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'

  // The list has no plant or location ids, so load the full batch
  let originalBatch
  try {
    originalBatch = (await apiFetch(`/planting-batches/${batch.id}?embed=locations`)).data
  } catch (error) {
    alert(error.message)
    return
  }

  currentBatch.value = {
    id: originalBatch.id,
    plantId: originalBatch.plantId,
    plantingDate: originalBatch.plantingDate ? originalBatch.plantingDate.split('T')[0] : '',
    harvestDate: originalBatch.harvestDate ? originalBatch.harvestDate.split('T')[0] : null,
    locationIds: Array.isArray(originalBatch.locations)
      ? originalBatch.locations.map((loc) => loc.id)
      : [],
  }
  isModalOpen.value = true
}

const openDeleteModal = (batch) => {
  modalErrorMessage.value = ''
  batchToDelete.value = batch
  isDeleteModalOpen.value = true
}

const closeModal = () => (isModalOpen.value = false)
const closeDeleteModal = () => (isDeleteModalOpen.value = false)

// --- COMPUTED & HELPERS ---
const selectedPlantName = computed(() => {
  const selected = plants.value.find((p) => p.id === filters.value.plantId)
  return selected ? selected.name : 'Semua Tanaman'
})

const tableColspan = computed(() => 3 + !filters.value.plantId + isAdmin.value)

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  const userTimezoneOffset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() + userTimezoneOffset).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

const getLocationNameById = (id) => {
  const loc = bedLocations.value.find((l) => l.id === id)
  return loc ? loc.name : ''
}

const availableLocations = computed(() => {
  return bedLocations.value.filter((loc) => !currentBatch.value.locationIds.includes(loc.id))
})

const removeLocation = (idToRemove) => {
  currentBatch.value.locationIds = currentBatch.value.locationIds.filter((id) => id !== idToRemove)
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

// --- LIFECYCLE & WATCHERS ---
onMounted(() => {
  fetchBatches()
  fetchPlants()
  fetchBedLocations()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => clearInterval(timeInterval))

watch(
  filters,
  () => {
    pagination.value.currentPage = 1
    fetchBatches()
  },
  { deep: true },
)

watch(locationToAdd, (newId) => {
  if (newId && !currentBatch.value.locationIds.includes(newId)) {
    currentBatch.value.locationIds.push(newId)
  }
  locationToAdd.value = null
})
</script>
