<template>
  <div>
    <PageHeader
      title="Kelola Tipe Aktuator"
      subtitle="Tambah, ubah, atau hapus data master untuk tipe aktuator."
    >
      <button type="button" class="btn btn-primary" @click="openAddModal">
        <AppIcon name="plus" class="h-4 w-4" />
        Tambah Tipe Aktuator Baru
      </button>
    </PageHeader>

    <DataTable
      :columns="['Nama Tipe', 'Deskripsi', 'Aksi']"
      :loading="isLoading"
      :error="errorMessage"
      :empty="actuatorTypes.length === 0"
      empty-text="Belum ada tipe aktuator. Tambahkan tipe pertama sebelum mendaftarkan aktuator."
      :retry="fetchActuatorTypes"
    >
      <tr v-for="type in actuatorTypes" :key="type.id">
        <td data-label="Nama Tipe" class="font-medium text-gray-900">{{ type.typeName }}</td>
        <td data-label="Deskripsi" class="text-gray-600 md:max-w-sm">
          <span class="md:line-clamp-2" :title="type.description">{{
            type.description || '-'
          }}</span>
        </td>
        <td>
          <RowActions
            :name="type.typeName"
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
      :title="modalMode === 'add' ? 'Tambah Tipe Aktuator Baru' : 'Ubah Tipe Aktuator'"
      :error="modalErrorMessage"
      @close="closeModal"
    >
      <form class="space-y-4" @submit.prevent="saveActuatorType">
        <div>
          <label for="typeName" class="label">Nama Tipe *</label>
          <input
            id="typeName"
            v-model="currentActuatorType.typeName"
            type="text"
            required
            class="input"
          />
        </div>
        <div>
          <label for="description" class="label">Deskripsi</label>
          <textarea
            id="description"
            v-model="currentActuatorType.description"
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
      @confirm="deleteActuatorType"
    >
      Apakah Anda yakin ingin menghapus tipe "{{ actuatorTypeToDelete?.typeName }}"?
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
const actuatorTypes = ref([])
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
const currentActuatorType = ref({})
const actuatorTypeToDelete = ref(null)

// --- DATA FETCHING ---
const fetchActuatorTypes = async () => {
  isLoading.value = true
  errorMessage.value = ''
  const params = new URLSearchParams({
    page: pagination.value.currentPage,
    limit: pagination.value.limit,
  })

  try {
    const result = await apiFetch(`/actuator-types?${params.toString()}`)
    // The last row of the last page was deleted
    if (result.page > result.lastPage && result.lastPage > 0) {
      pagination.value.currentPage = result.lastPage
      return await fetchActuatorTypes()
    }
    actuatorTypes.value = result.data
    pagination.value.lastPage = result.lastPage
    pagination.value.currentPage = result.page
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- CRUD OPERATIONS ---
const saveActuatorType = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/actuator-types/${currentActuatorType.value.id}` : '/actuator-types'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = {
    typeName: currentActuatorType.value.typeName,
    description: currentActuatorType.value.description,
  }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    toast(`Tipe aktuator "${payload.typeName}" berhasil disimpan.`)
    fetchActuatorTypes()
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

const deleteActuatorType = async () => {
  if (!actuatorTypeToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/actuator-types/${actuatorTypeToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    toast(`Tipe aktuator "${actuatorTypeToDelete.value.typeName}" berhasil dihapus.`)
    fetchActuatorTypes()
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
  currentActuatorType.value = { typeName: '', description: '' }
  isModalOpen.value = true
}

const openEditModal = (type) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'
  currentActuatorType.value = { ...type }
  isModalOpen.value = true
}

const openDeleteModal = (type) => {
  modalErrorMessage.value = ''
  actuatorTypeToDelete.value = type
  isDeleteModalOpen.value = true
}

const closeModal = () => (isModalOpen.value = false)
const closeDeleteModal = () => (isDeleteModalOpen.value = false)

// --- PAGINATION ---
const changePage = (page) => {
  if (page > 0 && page <= pagination.value.lastPage) {
    pagination.value.currentPage = page
    fetchActuatorTypes()
  }
}

// --- LIFECYCLE ---
onMounted(fetchActuatorTypes)
</script>
