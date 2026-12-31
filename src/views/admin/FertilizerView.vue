<template>
  <div>
    <PageHeader title="Manajemen Pupuk" subtitle="Lihat, tambah, dan kelola semua jenis pupuk.">
      <button type="button" class="btn btn-primary" @click="openAddModal">
        <AppIcon name="plus" class="h-4 w-4" />
        Tambah Pupuk Baru
      </button>
    </PageHeader>

    <DataTable
      :columns="['Nama', 'N (%)', 'P₂O₅ (%)', 'K₂O (%)', 'Aksi']"
      :loading="isLoading"
      :error="errorMessage"
      :empty="fertilizers.length === 0"
      empty-text="Belum ada pupuk. Tambahkan pupuk pertama beserta kandungan haranya."
      :retry="fetchFertilizers"
    >
      <tr v-for="fert in fertilizers" :key="fert.id">
        <td data-label="Nama" class="font-medium text-gray-900">{{ fert.name }}</td>
        <td data-label="N (%)">{{ fert.nPercentage ?? '-' }}</td>
        <td data-label="P₂O₅ (%)">{{ fert.pPercentage ?? '-' }}</td>
        <td data-label="K₂O (%)">{{ fert.kPercentage ?? '-' }}</td>
        <td>
          <RowActions
            :name="fert.name"
            @edit="openEditModal(fert)"
            @delete="openDeleteModal(fert)"
          />
        </td>
      </tr>
    </DataTable>

    <AppModal
      v-if="isModalOpen"
      :title="modalMode === 'add' ? 'Tambah Pupuk Baru' : 'Ubah Pupuk'"
      :error="modalErrorMessage"
      @close="closeModal"
    >
      <form class="space-y-4" @submit.prevent="saveFertilizer">
        <div>
          <label for="name" class="label">Nama *</label>
          <input id="name" v-model="currentFertilizer.name" type="text" required class="input" />
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label for="n_percentage" class="label">N (%)</label>
            <input
              id="n_percentage"
              v-model.number="currentFertilizer.nPercentage"
              type="number"
              step="0.01"
              class="input"
            />
          </div>
          <div>
            <label for="p_percentage" class="label">P₂O₅ (%)</label>
            <input
              id="p_percentage"
              v-model.number="currentFertilizer.pPercentage"
              type="number"
              step="0.01"
              class="input"
            />
          </div>
          <div>
            <label for="k_percentage" class="label">K₂O (%)</label>
            <input
              id="k_percentage"
              v-model.number="currentFertilizer.kPercentage"
              type="number"
              step="0.01"
              class="input"
            />
          </div>
        </div>
        <FormActions :busy="isSaving" @cancel="closeModal" />
      </form>
    </AppModal>

    <ConfirmDialog
      v-if="isDeleteModalOpen"
      :error="modalErrorMessage"
      :busy="isSaving"
      @close="closeDeleteModal"
      @confirm="deleteFertilizer"
    >
      Apakah Anda yakin ingin menghapus pupuk "{{ fertilizerToDelete?.name }}"?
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
import RowActions from '@/components/ui/RowActions.vue'
import { apiFetch } from '@/lib/api'
import { toast } from '@/lib/toast'

// --- STATE MANAGEMENT ---
const fertilizers = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const errorMessage = ref('')
const modalErrorMessage = ref('')

// Modal state
const isModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const modalMode = ref('add')
const currentFertilizer = ref({ name: '', nPercentage: null, pPercentage: null, kPercentage: null })
const fertilizerToDelete = ref(null)

// --- DATA FETCHING ---
const fetchFertilizers = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const result = await apiFetch('/fertilizers')
    fertilizers.value = result.data
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- CRUD OPERATIONS ---
const saveFertilizer = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/fertilizers/${currentFertilizer.value.id}` : '/fertilizers'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = { ...currentFertilizer.value }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    toast(`Pupuk "${payload.name}" berhasil disimpan.`)
    fetchFertilizers()
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

const deleteFertilizer = async () => {
  if (!fertilizerToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/fertilizers/${fertilizerToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    toast(`Pupuk "${fertilizerToDelete.value.name}" berhasil dihapus.`)
    fetchFertilizers()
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
  currentFertilizer.value = { name: '', nPercentage: null, pPercentage: null, kPercentage: null }
  isModalOpen.value = true
}

const openEditModal = (fert) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'
  currentFertilizer.value = { ...fert }
  isModalOpen.value = true
}

const openDeleteModal = (fert) => {
  modalErrorMessage.value = ''
  fertilizerToDelete.value = fert
  isDeleteModalOpen.value = true
}

const closeModal = () => (isModalOpen.value = false)
const closeDeleteModal = () => (isDeleteModalOpen.value = false)

// --- LIFECYCLE ---
onMounted(fetchFertilizers)
</script>
