<template>
  <div>
    <PageHeader
      title="Manajemen Lokasi"
      subtitle="Lihat, tambah, dan kelola semua data lokasi greenhouse."
    >
      <button type="button" class="btn btn-primary" @click="openAddModal">
        <AppIcon name="plus" class="h-4 w-4" />
        Tambah Lokasi Baru
      </button>
    </PageHeader>

    <DataTable
      :columns="['Nama Publik', 'Alamat', 'Koordinat', 'Aksi']"
      :loading="isLoading"
      :error="errorMessage"
      :empty="locations.length === 0"
      empty-text="Belum ada lokasi. Tambahkan lokasi greenhouse pertama Anda."
      :retry="fetchLocations"
    >
      <tr v-for="loc in locations" :key="loc.id">
        <td data-label="Nama Publik" class="font-medium text-gray-900">{{ loc.publicName }}</td>
        <td data-label="Alamat" class="text-gray-600 md:max-w-sm">
          <span class="md:line-clamp-2" :title="loc.address">{{ loc.address || '-' }}</span>
        </td>
        <td data-label="Koordinat" class="text-gray-600">
          {{ [loc.latitude, loc.longitude].filter((v) => (v ?? '') !== '').join(', ') || '-' }}
        </td>
        <td>
          <RowActions
            :name="loc.publicName"
            @edit="openEditModal(loc)"
            @delete="openDeleteModal(loc)"
          />
        </td>
      </tr>
    </DataTable>

    <AppModal
      v-if="isModalOpen"
      :title="modalMode === 'add' ? 'Tambah Lokasi Baru' : 'Ubah Lokasi'"
      :error="modalErrorMessage"
      @close="closeModal"
    >
      <form class="space-y-4" @submit.prevent="saveLocation">
        <div>
          <label for="publicName" class="label">Nama Publik *</label>
          <input
            id="publicName"
            v-model="currentLocation.publicName"
            type="text"
            required
            class="input"
          />
        </div>
        <div>
          <label for="address" class="label">Alamat</label>
          <textarea id="address" v-model="currentLocation.address" rows="3" class="input" />
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="latitude" class="label">Latitude</label>
            <input id="latitude" v-model="currentLocation.latitude" type="text" class="input" />
          </div>
          <div>
            <label for="longitude" class="label">Longitude</label>
            <input id="longitude" v-model="currentLocation.longitude" type="text" class="input" />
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
      @confirm="deleteLocation"
    >
      Apakah Anda yakin ingin menghapus lokasi "{{ locationToDelete?.publicName }}"?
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

// --- State ---
const locations = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const errorMessage = ref('')
const modalErrorMessage = ref('')
const isModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const modalMode = ref('add')
const currentLocation = ref({})
const locationToDelete = ref(null)
// --- Data Fetching ---
const fetchLocations = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const result = await apiFetch('/locations')
    locations.value = result.data
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- CRUD ---
const saveLocation = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/locations/${currentLocation.value.id}` : '/locations'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = { ...currentLocation.value }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    toast(`Lokasi "${payload.publicName}" berhasil disimpan.`)
    fetchLocations()
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

const deleteLocation = async () => {
  if (!locationToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/locations/${locationToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    toast(`Lokasi "${locationToDelete.value.publicName}" berhasil dihapus.`)
    fetchLocations()
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

// --- Modal Handlers ---
const openAddModal = () => {
  modalErrorMessage.value = ''
  modalMode.value = 'add'
  currentLocation.value = { publicName: '', address: '', latitude: '', longitude: '' }
  isModalOpen.value = true
}

const openEditModal = (loc) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'
  currentLocation.value = { ...loc }
  isModalOpen.value = true
}

const openDeleteModal = (loc) => {
  modalErrorMessage.value = ''
  locationToDelete.value = loc
  isDeleteModalOpen.value = true
}

const closeModal = () => (isModalOpen.value = false)
const closeDeleteModal = () => (isDeleteModalOpen.value = false)

// --- Lifecycle ---
onMounted(fetchLocations)
</script>
```
