<template>
  <div>
    <PageHeader title="Kelola Sensor" subtitle="Tambah, ubah, atau hapus masing-masing sensor.">
      <button type="button" class="btn btn-primary" @click="openAddModal">
        <AppIcon name="plus" class="h-4 w-4" />
        Tambah Sensor Baru
      </button>
    </PageHeader>

    <DataTable
      :columns="['Nama', 'Nama Publik', 'Tipe', 'Lokasi', 'Aksi']"
      :loading="isLoading"
      :error="errorMessage"
      :empty="sensors.length === 0"
      empty-text="Belum ada sensor. Tambahkan sensor pertama dan pilih tipenya."
      :retry="fetchAllData"
    >
      <tr v-for="sensor in sensors" :key="sensor.id">
        <td data-label="Nama" class="font-medium text-gray-900">{{ sensor.name }}</td>
        <td data-label="Nama Publik">{{ sensor.publicName }}</td>
        <td data-label="Tipe">{{ getTypeNameById(sensor.sensorTypeId) }}</td>
        <td data-label="Lokasi">{{ getLocationNameById(sensor.bedLocationId) }}</td>
        <td>
          <RowActions
            :name="sensor.name"
            @edit="openEditModal(sensor)"
            @delete="openDeleteModal(sensor)"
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
      :title="modalMode === 'add' ? 'Tambah Sensor Baru' : 'Ubah Sensor'"
      :error="modalErrorMessage"
      @close="closeModal"
    >
      <form class="space-y-4" @submit.prevent="saveSensor">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label for="name" class="label">Nama *</label>
            <input id="name" v-model="currentSensor.name" type="text" required class="input" />
          </div>
          <div>
            <label for="publicName" class="label">Nama Publik *</label>
            <input
              id="publicName"
              v-model="currentSensor.publicName"
              type="text"
              required
              class="input"
            />
          </div>
          <div>
            <label for="sensorTypeId" class="label">Tipe Sensor *</label>
            <select id="sensorTypeId" v-model="currentSensor.sensorTypeId" class="input" required>
              <option disabled value="">Pilih tipe</option>
              <option v-for="type in sensorTypes" :key="type.id" :value="type.id">
                {{ type.name }}
              </option>
            </select>
          </div>
          <div>
            <label for="bedLocationId" class="label">Lokasi Bedengan</label>
            <select id="bedLocationId" v-model="currentSensor.bedLocationId" class="input">
              <option :value="null">-- Tanpa Lokasi (Global) --</option>
              <option v-for="loc in bedLocations" :key="loc.id" :value="loc.id">
                {{ loc.name }}
              </option>
            </select>
          </div>
        </div>
        <div>
          <label for="description" class="label">Deskripsi</label>
          <textarea id="description" v-model="currentSensor.desc" rows="4" class="input" />
        </div>
        <FormActions :busy="isSaving" @cancel="closeModal" />
      </form>
    </AppModal>

    <ConfirmDialog
      v-if="isDeleteModalOpen"
      :error="modalErrorMessage"
      :busy="isSaving"
      @close="closeDeleteModal"
      @confirm="deleteSensor"
    >
      Apakah Anda yakin ingin menghapus sensor "{{ sensorToDelete?.name }}"?
    </ConfirmDialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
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

// --- STATE MANAGEMENT ---
const sensors = ref([])
const sensorTypes = ref([])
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
const currentSensor = ref({})
const sensorToDelete = ref(null)

// --- DATA FETCHING ---
const fetchAllData = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const params = new URLSearchParams({
      page: pagination.value.currentPage,
      limit: pagination.value.limit,
    })
    const [sensorsResult, typesResult, locationsResult] = await Promise.all([
      apiFetch(`/sensors?${params.toString()}`),
      apiFetch('/sensor-types'),
      apiFetch('/bed-locations'),
    ])
    // The last row of the last page was deleted
    if (sensorsResult.page > sensorsResult.lastPage && sensorsResult.lastPage > 0) {
      pagination.value.currentPage = sensorsResult.lastPage
      return await fetchAllData()
    }

    sensors.value = sensorsResult.data
    pagination.value.lastPage = sensorsResult.lastPage
    pagination.value.currentPage = sensorsResult.page

    sensorTypes.value = typesResult.data
    bedLocations.value = locationsResult.data
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- CRUD OPERATIONS ---
const saveSensor = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/sensors/${currentSensor.value.id}` : '/sensors'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = {
    name: currentSensor.value.name,
    publicName: currentSensor.value.publicName,
    desc: currentSensor.value.desc,
    sensorTypeId: currentSensor.value.sensorTypeId,
    bedLocationId: currentSensor.value.bedLocationId || null,
  }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    toast(`Sensor "${payload.name}" berhasil disimpan.`)
    fetchAllData()
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

const deleteSensor = async () => {
  if (!sensorToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/sensors/${sensorToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    toast(`Sensor "${sensorToDelete.value.name}" berhasil dihapus.`)
    fetchAllData()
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
  currentSensor.value = {
    name: '',
    publicName: '',
    desc: '',
    sensorTypeId: '',
    bedLocationId: null,
  }
  isModalOpen.value = true
}

const openEditModal = (sensor) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'
  currentSensor.value = { ...sensor }
  isModalOpen.value = true
}

const openDeleteModal = (sensor) => {
  modalErrorMessage.value = ''
  sensorToDelete.value = sensor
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
  const type = sensorTypes.value.find((t) => t.id === id)
  return type ? type.name : 'N/A'
}

const getLocationNameById = (id) => {
  if (!id) return 'Global'
  const loc = bedLocations.value.find((l) => l.id === id)
  return loc ? loc.name : 'N/A'
}

// --- LIFECYCLE ---
onMounted(fetchAllData)
</script>
