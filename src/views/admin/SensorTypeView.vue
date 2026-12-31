<template>
  <div>
    <PageHeader
      title="Kelola Tipe Sensor"
      subtitle="Tambah, ubah, atau hapus data master untuk tipe sensor."
    >
      <button type="button" class="btn btn-primary" @click="openAddModal">
        <AppIcon name="plus" class="h-4 w-4" />
        Tambah Tipe Sensor Baru
      </button>
    </PageHeader>

    <DataTable
      :columns="['Nama', 'Kode Tipe', 'Deskripsi', 'Aksi']"
      :loading="isLoading"
      :error="errorMessage"
      :empty="sensorTypes.length === 0"
      empty-text="Belum ada tipe sensor. Tambahkan tipe pertama sebelum mendaftarkan sensor."
      :retry="fetchSensorTypes"
    >
      <tr v-for="type in sensorTypes" :key="type.id">
        <td data-label="Nama" class="font-medium text-gray-900">{{ type.name }}</td>
        <td data-label="Kode Tipe">
          <span class="badge badge-gray font-mono">{{ type.typeCode }}</span>
        </td>
        <td data-label="Deskripsi" class="text-gray-600 md:max-w-sm">
          <span class="md:line-clamp-2" :title="type.description">{{
            type.description || '-'
          }}</span>
        </td>
        <td>
          <RowActions
            :name="type.name"
            @edit="openEditModal(type)"
            @delete="openDeleteModal(type)"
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
      :title="modalMode === 'add' ? 'Tambah Tipe Sensor Baru' : 'Ubah Tipe Sensor'"
      :error="modalErrorMessage"
      @close="closeModal"
    >
      <form class="space-y-4" @submit.prevent="saveSensorType">
        <div>
          <label for="name" class="label">Nama *</label>
          <input id="name" v-model="currentSensorType.name" type="text" required class="input" />
        </div>
        <div>
          <label for="typeCode" class="label">Kode Tipe *</label>
          <input
            id="typeCode"
            v-model="currentSensorType.typeCode"
            type="text"
            required
            class="input"
          />
        </div>
        <div>
          <label for="description" class="label">Deskripsi</label>
          <textarea
            id="description"
            v-model="currentSensorType.description"
            rows="4"
            class="input"
          />
        </div>
        <FormActions :busy="isSaving" @cancel="closeModal" />
      </form>
    </AppModal>

    <ConfirmDialog
      v-if="isDeleteModalOpen"
      :error="modalErrorMessage"
      :busy="isSaving"
      @close="closeDeleteModal"
      @confirm="deleteSensorType"
    >
      Apakah Anda yakin ingin menghapus tipe "{{ sensorTypeToDelete?.name }}"?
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
const sensorTypes = ref([])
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
const currentSensorType = ref({})
const sensorTypeToDelete = ref(null)

// --- DATA FETCHING ---
const fetchSensorTypes = async () => {
  isLoading.value = true
  errorMessage.value = ''
  const params = new URLSearchParams({
    page: pagination.value.currentPage,
    limit: pagination.value.limit,
  })

  try {
    const result = await apiFetch(`/sensor-types?${params.toString()}`)
    // The last row of the last page was deleted
    if (result.page > result.lastPage && result.lastPage > 0) {
      pagination.value.currentPage = result.lastPage
      return await fetchSensorTypes()
    }
    sensorTypes.value = result.data
    pagination.value.lastPage = result.lastPage
    pagination.value.currentPage = result.page
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- CRUD OPERATIONS ---
const saveSensorType = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/sensor-types/${currentSensorType.value.id}` : '/sensor-types'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = {
    name: currentSensorType.value.name,
    typeCode: currentSensorType.value.typeCode,
    description: currentSensorType.value.description,
  }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    toast(`Tipe sensor "${payload.name}" berhasil disimpan.`)
    fetchSensorTypes()
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

const deleteSensorType = async () => {
  if (!sensorTypeToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/sensor-types/${sensorTypeToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    toast(`Tipe sensor "${sensorTypeToDelete.value.name}" berhasil dihapus.`)
    fetchSensorTypes()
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
  currentSensorType.value = { name: '', typeCode: '', description: '' }
  isModalOpen.value = true
}

const openEditModal = (type) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'
  currentSensorType.value = { ...type }
  isModalOpen.value = true
}

const openDeleteModal = (type) => {
  modalErrorMessage.value = ''
  sensorTypeToDelete.value = type
  isDeleteModalOpen.value = true
}

const closeModal = () => (isModalOpen.value = false)
const closeDeleteModal = () => (isDeleteModalOpen.value = false)

// --- PAGINATION ---
const changePage = (page) => {
  if (page > 0 && page <= pagination.value.lastPage) {
    pagination.value.currentPage = page
    fetchSensorTypes()
  }
}

// --- LIFECYCLE ---
onMounted(fetchSensorTypes)
</script>
