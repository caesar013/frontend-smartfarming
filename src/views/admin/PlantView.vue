<template>
  <div>
    <PageHeader title="Kelola Tanaman" subtitle="Tambah, ubah, atau hapus data master tanaman.">
      <button type="button" class="btn btn-primary" @click="openAddModal">
        <AppIcon name="plus" class="h-4 w-4" />
        Tambah Tanaman Baru
      </button>
    </PageHeader>

    <DataTable
      :columns="['Nama', 'Nama Ilmiah', 'Deskripsi', 'Aksi']"
      :loading="isLoading"
      :error="errorMessage"
      :empty="plants.length === 0"
      empty-text="Belum ada tanaman. Tambahkan tanaman pertama untuk mulai mengatur parameternya."
      :retry="fetchPlants"
    >
      <tr v-for="plant in plants" :key="plant.id">
        <td data-label="Nama" class="font-medium text-gray-900">{{ plant.name }}</td>
        <td data-label="Nama Ilmiah" class="italic">{{ plant.scientificName || '-' }}</td>
        <td data-label="Deskripsi" class="text-gray-600 md:max-w-sm">
          <span class="md:line-clamp-2" :title="plant.description">{{
            plant.description || '-'
          }}</span>
        </td>
        <td>
          <RowActions
            :name="plant.name"
            @edit="openEditModal(plant)"
            @delete="openDeleteModal(plant)"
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
      :title="modalMode === 'add' ? 'Tambah Tanaman Baru' : 'Ubah Tanaman'"
      :error="modalErrorMessage"
      @close="closeModal"
    >
      <form class="space-y-4" @submit.prevent="savePlant">
        <div>
          <label for="name" class="label">Nama Tanaman *</label>
          <input id="name" v-model="currentPlant.name" type="text" class="input" required />
        </div>
        <div>
          <label for="scientificName" class="label">Nama Ilmiah</label>
          <input
            id="scientificName"
            v-model="currentPlant.scientificName"
            type="text"
            class="input"
          />
        </div>
        <div>
          <label for="description" class="label">Deskripsi</label>
          <textarea id="description" v-model="currentPlant.description" rows="4" class="input" />
        </div>
        <FormActions :busy="isSaving" @cancel="closeModal" />
      </form>
    </AppModal>

    <ConfirmDialog
      v-if="isDeleteModalOpen"
      :error="modalErrorMessage"
      :busy="isSaving"
      @close="closeDeleteModal"
      @confirm="deletePlant"
    >
      Apakah Anda yakin ingin menghapus tanaman "{{ plantToDelete?.name }}"?
    </ConfirmDialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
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
const plants = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const errorMessage = ref('')
const modalErrorMessage = ref('')
const router = useRouter()

const pagination = ref({
  currentPage: 1,
  limit: 10,
  lastPage: 1,
})

// Modal state
const isModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const modalMode = ref('add')
const currentPlant = ref({})
const plantToDelete = ref(null)

// --- DATA FETCHING ---
const fetchPlants = async () => {
  isLoading.value = true
  errorMessage.value = ''
  const params = new URLSearchParams({
    page: pagination.value.currentPage,
    limit: pagination.value.limit,
  })

  try {
    const result = await apiFetch(`/plants?${params.toString()}`)
    // The last row of the last page was deleted
    if (result.page > result.lastPage && result.lastPage > 0) {
      pagination.value.currentPage = result.lastPage
      return await fetchPlants()
    }
    plants.value = result.data
    pagination.value.lastPage = result.lastPage
    pagination.value.currentPage = result.page
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- CRUD OPERATIONS ---
const savePlant = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/plants/${currentPlant.value.id}` : '/plants'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = {
    name: currentPlant.value.name,
    scientificName: currentPlant.value.scientificName,
    description: currentPlant.value.description,
  }

  try {
    const result = await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    toast(`Tanaman "${payload.name}" berhasil disimpan.`)

    if (isEditing) {
      fetchPlants()
    } else {
      const newPlantId = result.data.id
      router.push({ name: 'admin-growth-parameters', query: { newPlantId } })
    }
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

const deletePlant = async () => {
  if (!plantToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/plants/${plantToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    toast(`Tanaman "${plantToDelete.value.name}" berhasil dihapus.`)
    fetchPlants()
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

// --- MODAL HANDLERS ---
const openAddModal = () => {
  modalMode.value = 'add'
  modalErrorMessage.value = ''
  currentPlant.value = { name: '', scientificName: '', description: '' }
  isModalOpen.value = true
}

const openEditModal = (plant) => {
  modalMode.value = 'edit'
  modalErrorMessage.value = ''
  currentPlant.value = { ...plant }
  isModalOpen.value = true
}

const openDeleteModal = (plant) => {
  plantToDelete.value = plant
  modalErrorMessage.value = ''
  isDeleteModalOpen.value = true
}

const closeModal = () => (isModalOpen.value = false)
const closeDeleteModal = () => (isDeleteModalOpen.value = false)

// --- PAGINATION ---
const changePage = (page) => {
  if (page > 0 && page <= pagination.value.lastPage) {
    pagination.value.currentPage = page
    fetchPlants()
  }
}

// --- LIFECYCLE ---
onMounted(fetchPlants)
</script>
