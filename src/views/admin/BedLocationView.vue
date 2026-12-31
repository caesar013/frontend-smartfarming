<template>
  <div>
    <PageHeader
      title="Manajemen Bedengan"
      subtitle="Tambah, ubah, atau hapus data master untuk lokasi bedengan."
    >
      <button type="button" class="btn btn-primary" @click="openAddModal">
        <AppIcon name="plus" class="h-4 w-4" />
        Tambah Bedengan Baru
      </button>
    </PageHeader>

    <DataTable
      :columns="['Nama Bedengan', 'Lokasi Utama', 'Deskripsi', 'Aksi']"
      :loading="isLoading"
      :error="errorMessage"
      :empty="beds.length === 0"
      empty-text="Belum ada bedengan. Tambahkan bedengan pertama di salah satu lokasi."
      :retry="fetchInitialData"
    >
      <tr v-for="bed in beds" :key="bed.id">
        <td data-label="Nama Bedengan" class="font-medium text-gray-900">{{ bed.name }}</td>
        <td data-label="Lokasi Utama" class="text-gray-600">
          {{ getLocationNameById(bed.locationId) }}
        </td>
        <td data-label="Deskripsi" class="text-gray-600 md:max-w-sm">
          <span class="md:line-clamp-2" :title="bed.description">{{ bed.description || '-' }}</span>
        </td>
        <td>
          <RowActions :name="bed.name" @edit="openEditModal(bed)" @delete="openDeleteModal(bed)" />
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
      :title="modalMode === 'add' ? 'Tambah Bedengan Baru' : 'Ubah Bedengan'"
      :error="modalErrorMessage"
      @close="closeModal"
    >
      <form class="space-y-4" @submit.prevent="saveBedLocation">
        <div>
          <label for="name" class="label">Nama Bedengan *</label>
          <input id="name" v-model="currentBed.name" type="text" required class="input" />
        </div>
        <div>
          <label for="locationId" class="label">Lokasi Utama *</label>
          <select id="locationId" v-model="currentBed.locationId" class="input" required>
            <option disabled value="">Pilih lokasi utama</option>
            <option v-for="loc in mainLocations" :key="loc.id" :value="loc.id">
              {{ loc.publicName }}
            </option>
          </select>
        </div>
        <div>
          <label for="description" class="label">Deskripsi</label>
          <textarea id="description" v-model="currentBed.description" rows="4" class="input" />
        </div>
        <FormActions :busy="isSaving" @cancel="closeModal" />
      </form>
    </AppModal>

    <ConfirmDialog
      v-if="isDeleteModalOpen"
      :error="modalErrorMessage"
      :busy="isSaving"
      @close="closeDeleteModal"
      @confirm="deleteBedLocation"
    >
      Apakah Anda yakin ingin menghapus bedengan "{{ bedToDelete?.name }}"?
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
      apiFetch('/locations'), // Fetch all main locations for the dropdown
    ])
    // The last row of the last page was deleted
    if (bedsResult.page > bedsResult.lastPage && bedsResult.lastPage > 0) {
      pagination.value.currentPage = bedsResult.lastPage
      return await fetchInitialData()
    }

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
    toast(`Bedengan "${payload.name}" berhasil disimpan.`)
    fetchInitialData()
  } catch (error) {
    modalErrorMessage.value = error.message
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
    toast(`Bedengan "${bedToDelete.value.name}" berhasil dihapus.`)
    fetchInitialData()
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
  const loc = mainLocations.value.find((l) => l.id === id)
  return loc ? loc.publicName : 'Tidak Diketahui'
}

// --- LIFECYCLE ---
onMounted(fetchInitialData)
</script>
