<template>
  <div>
    <PageHeader
      title="Manajemen Batch Tanam"
      subtitle="Lihat, tambah, dan kelola semua catatan batch tanam untuk setiap jenis tanaman."
    >
      <button v-if="isAdmin" type="button" class="btn btn-primary" @click="openAddModal">
        <AppIcon name="plus" class="h-4 w-4" />
        Tambah Batch Baru
      </button>
    </PageHeader>

    <AlertBox v-if="lookupError" class="mb-4" :retry="fetchLookups">{{ lookupError }}</AlertBox>

    <div class="mb-6 sm:max-w-xs">
      <label for="plant-filter" class="label">Tanaman</label>
      <select id="plant-filter" v-model="filters.plantId" class="input">
        <option value="">Semua Tanaman</option>
        <option v-for="plant in plants" :key="plant.id" :value="plant.id">
          {{ plant.name }}
        </option>
      </select>
    </div>

    <DataTable
      :columns="columns"
      :loading="isLoading"
      :error="errorMessage"
      :empty="batches.length === 0"
      empty-text="Tidak ada batch yang ditemukan."
      :retry="fetchBatches"
    >
      <tr v-for="batch in batches" :key="batch.id">
        <td v-if="!filters.plantId" data-label="Nama Tanaman" class="font-medium text-gray-900">
          {{ batch.plant.name ?? 'Tanaman dihapus' }}
        </td>
        <td data-label="Tanggal Tanam" class="md:whitespace-nowrap">
          {{ formatDate(batch.plantingDate) }}
        </td>
        <td data-label="Lokasi">
          <div class="flex min-w-0 flex-wrap justify-end gap-2 md:justify-start">
            <span v-for="loc in batch.locations" :key="loc.name" class="badge badge-gray">
              {{ loc.name }}
            </span>
          </div>
        </td>
        <td data-label="Fase & Tugas Saat Ini">
          <div v-if="batch.dailyStatus" class="min-w-0">
            <div class="flex flex-wrap items-center justify-end gap-2 md:justify-start">
              <span
                :class="[
                  'badge',
                  batch.dailyStatus.stageName === 'Generative' ? 'badge-green' : 'badge-blue',
                ]"
              >
                {{ batch.dailyStatus.stageName }}
              </span>
              <span class="text-sm text-gray-600">Hari ke {{ batch.dailyStatus.age }}</span>
            </div>

            <div
              v-if="batch.dailyStatus.tasks && batch.dailyStatus.tasks.length > 0"
              class="mt-2 flex flex-col items-end gap-1 md:items-start"
            >
              <span
                v-for="task in batch.dailyStatus.tasks"
                :key="task.id"
                class="badge badge-gray gap-1 rounded-lg"
              >
                <AppIcon name="check-circle" class="h-3.5 w-3.5 flex-shrink-0" />
                {{ task.fertilizer?.name ?? 'Pupuk dihapus' }}: {{ task.amount }} {{ task.unit }}
              </span>
            </div>

            <div v-else class="mt-2 text-xs text-gray-600">
              Tidak ada tugas yang dijadwalkan untuk hari ini.
            </div>
          </div>
          <span v-else>-</span>
        </td>
        <td v-if="isAdmin">
          <RowActions
            :name="`batch ${batch.plant.name ?? 'Tanaman dihapus'} ${formatDate(batch.plantingDate)}`"
            @edit="openEditModal(batch)"
            @delete="openDeleteModal(batch)"
          />
        </td>
      </tr>
    </DataTable>

    <PaginationBar
      v-if="pagination.lastPage > 1"
      :page="pagination.currentPage"
      :last-page="pagination.lastPage"
      @change="changePage"
    />

    <AppModal
      v-if="isModalOpen"
      :title="modalMode === 'add' ? 'Tambah Batch Tanam Baru' : 'Ubah Batch Tanam'"
      :error="modalErrorMessage"
      @close="closeModal"
    >
      <form class="space-y-4" @submit.prevent="saveBatch">
        <div>
          <label for="plantingDate" class="label">Tanggal Tanam *</label>
          <input
            id="plantingDate"
            v-model="currentBatch.plantingDate"
            type="date"
            class="input"
            required
          />
        </div>
        <div>
          <label for="plant" class="label">Tanaman *</label>
          <select id="plant" v-model="currentBatch.plantId" class="input" required>
            <option disabled value="">Pilih tanaman</option>
            <option v-for="plant in plants" :key="plant.id" :value="plant.id">
              {{ plant.name }}
            </option>
          </select>
        </div>
        <div>
          <label for="bedLocations" class="label">Lokasi Bedengan *</label>
          <ul v-if="currentBatch.locationIds.length > 0" class="mb-2 flex flex-wrap gap-2">
            <li
              v-for="locId in currentBatch.locationIds"
              :key="locId"
              class="flex min-w-0 items-center rounded-full bg-gray-100 pl-3 text-sm text-gray-800"
            >
              {{ getLocationNameById(locId) }}
              <button
                type="button"
                class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-gray-600 hover:bg-gray-200 hover:text-red-700"
                :aria-label="`Hapus lokasi ${getLocationNameById(locId)}`"
                @click="removeLocation(locId)"
              >
                <AppIcon name="close" class="h-4 w-4" />
              </button>
            </li>
          </ul>
          <select id="bedLocations" v-model="locationToAdd" class="input">
            <option :value="null" disabled>Tambah lokasi...</option>
            <option v-for="loc in availableLocations" :key="loc.id" :value="loc.id">
              {{ loc.name }}
            </option>
          </select>
        </div>
        <div v-if="modalMode === 'edit'">
          <label for="harvestDate" class="label">Tanggal Panen</label>
          <input id="harvestDate" v-model="currentBatch.harvestDate" type="date" class="input" />
        </div>
        <FormActions :busy="isSaving" @cancel="closeModal" />
      </form>
    </AppModal>

    <ConfirmDialog
      v-if="isDeleteModalOpen"
      :error="modalErrorMessage"
      :busy="isSaving"
      @close="closeDeleteModal"
      @confirm="deleteBatch"
    >
      Apakah Anda yakin ingin menghapus batch untuk "{{
        batchToDelete?.plant.name ?? 'Tanaman dihapus'
      }}" yang ditanam pada {{ formatDate(batchToDelete?.plantingDate) }}?
    </ConfirmDialog>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import AlertBox from '@/components/ui/AlertBox.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import AppModal from '@/components/ui/AppModal.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import DataTable from '@/components/ui/DataTable.vue'
import FormActions from '@/components/ui/FormActions.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import RowActions from '@/components/ui/RowActions.vue'
import { apiFetch } from '@/lib/api'
import { toast } from '@/lib/toast'
import { isAdmin } from '@/lib/session'

// --- STATE MANAGEMENT ---
const batches = ref([])
const plants = ref([])
const bedLocations = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const errorMessage = ref('')
const modalErrorMessage = ref('')
const lookupError = ref('')
const filters = ref({ plantId: '' })
const pagination = ref({ currentPage: 1, limit: 10, lastPage: 1 })
const locationToAdd = ref(null)

// Modal state
const isModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const modalMode = ref('add')
const currentBatch = ref({ plantId: '', plantingDate: '', locationIds: [], harvestDate: null })
const batchToDelete = ref(null)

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
    // The last row of the last page was deleted
    if (pagination.value.currentPage > result.meta.last_page && result.meta.last_page > 0) {
      pagination.value.currentPage = result.meta.last_page
      return await fetchBatches()
    }
    batches.value = result.data
    pagination.value.lastPage = result.meta.last_page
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
    lookupError.value = error.message
  }
}

const fetchBedLocations = async () => {
  try {
    const result = await apiFetch('/bed-locations')
    bedLocations.value = result.data
  } catch (error) {
    console.error('Gagal mengambil data lokasi bedengan:', error)
    lookupError.value = error.message
  }
}

// Plants and bed locations feed the filter and the form
const fetchLookups = () => {
  lookupError.value = ''
  fetchPlants()
  fetchBedLocations()
}

// --- CRUD OPERATIONS ---
const saveBatch = async () => {
  modalErrorMessage.value = ''
  if (currentBatch.value.locationIds.length === 0) {
    modalErrorMessage.value = 'Pilih minimal satu lokasi bedengan.'
    return
  }
  isSaving.value = true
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
    const plant = plants.value.find((p) => p.id === payload.plantId)
    toast(`Batch tanam "${plant?.name ?? 'Tanaman'}" berhasil disimpan.`)
    fetchBatches()
  } catch (error) {
    modalErrorMessage.value = error.message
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
    toast(`Batch tanam "${batchToDelete.value.plant.name ?? 'Tanaman dihapus'}" berhasil dihapus.`)
    fetchBatches()
  } catch (error) {
    modalErrorMessage.value = error.message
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
    toast(error.message, 'error')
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
const columns = computed(() => [
  ...(filters.value.plantId ? [] : ['Nama Tanaman']),
  'Tanggal Tanam',
  'Lokasi',
  'Fase & Tugas Saat Ini',
  ...(isAdmin.value ? ['Aksi'] : []),
])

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

// --- LIFECYCLE & WATCHERS ---
onMounted(() => {
  fetchBatches()
  fetchLookups()
})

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
