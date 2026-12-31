<template>
  <div>
    <PageHeader title="Kelola Aktuator" subtitle="Tambah, ubah, atau hapus masing-masing aktuator.">
      <button type="button" class="btn btn-primary" @click="openAddModal">
        <AppIcon name="plus" class="h-4 w-4" />
        Tambah Aktuator Baru
      </button>
    </PageHeader>

    <DataTable
      :columns="['Nama', 'Tipe', 'Lokasi', 'Pin Relay', 'Durasi Maks (mnt)', 'Aksi']"
      :loading="isLoading"
      :error="errorMessage"
      :empty="actuators.length === 0"
      empty-text="Belum ada aktuator. Tambahkan aktuator pertama dan tentukan pin relaynya."
      :retry="fetchAllData"
    >
      <tr v-for="actuator in actuators" :key="actuator.id">
        <td data-label="Nama" class="font-medium text-gray-900">{{ actuator.name }}</td>
        <td data-label="Tipe">{{ getTypeNameById(actuator.actuatorTypeId) }}</td>
        <td data-label="Lokasi">{{ getLocationNameById(actuator.bedLocationId) }}</td>
        <td data-label="Pin Relay">{{ actuator.relayPin }}</td>
        <td data-label="Durasi Maks (mnt)">{{ actuator.maxDuration }}</td>
        <td>
          <RowActions
            :name="actuator.name"
            @edit="openEditModal(actuator)"
            @delete="openDeleteModal(actuator)"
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
      :title="modalMode === 'add' ? 'Tambah Aktuator Baru' : 'Ubah Aktuator'"
      :error="modalErrorMessage"
      @close="closeModal"
    >
      <form class="space-y-4" @submit.prevent="saveActuator">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label for="name" class="label">Nama *</label>
            <input id="name" v-model="currentActuator.name" type="text" required class="input" />
          </div>
          <div v-if="modalMode === 'edit'">
            <label for="slug" class="label">Slug</label>
            <input id="slug" v-model="currentActuator.slug" type="text" class="input" />
          </div>
          <div>
            <label for="actuatorTypeId" class="label">Tipe Aktuator *</label>
            <select
              id="actuatorTypeId"
              v-model="currentActuator.actuatorTypeId"
              class="input"
              required
            >
              <option disabled value="">Pilih tipe</option>
              <option v-for="type in actuatorTypes" :key="type.id" :value="type.id">
                {{ type.typeName }}
              </option>
            </select>
          </div>
          <div>
            <label for="bedLocationId" class="label">Lokasi Bedengan</label>
            <select id="bedLocationId" v-model="currentActuator.bedLocationId" class="input">
              <option :value="null">-- Tanpa Lokasi (Global) --</option>
              <option v-for="loc in bedLocations" :key="loc.id" :value="loc.id">
                {{ loc.name }}
              </option>
            </select>
          </div>
          <div>
            <label for="relayPin" class="label">Pin Relay *</label>
            <input
              id="relayPin"
              v-model="currentActuator.relayPin"
              type="number"
              min="0"
              max="99"
              required
              class="input"
            />
          </div>
          <div>
            <label for="maxDuration" class="label">Durasi Maks (menit)</label>
            <input
              id="maxDuration"
              v-model="currentActuator.maxDuration"
              type="number"
              min="1"
              max="60"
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
      @confirm="deleteActuator"
    >
      Apakah Anda yakin ingin menghapus aktuator "{{ actuatorToDelete?.name }}"?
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
const actuators = ref([])
const actuatorTypes = ref([])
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
const currentActuator = ref({})
const actuatorToDelete = ref(null)

// --- DATA FETCHING ---
const fetchAllData = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const params = new URLSearchParams({
      page: pagination.value.currentPage,
      limit: pagination.value.limit,
    })
    const [actuatorsResult, typesResult, locationsResult] = await Promise.all([
      apiFetch(`/actuators?${params.toString()}`),
      apiFetch('/actuator-types'),
      apiFetch('/bed-locations'),
    ])
    // The last row of the last page was deleted
    if (actuatorsResult.page > actuatorsResult.lastPage && actuatorsResult.lastPage > 0) {
      pagination.value.currentPage = actuatorsResult.lastPage
      return await fetchAllData()
    }

    actuators.value = actuatorsResult.data
    pagination.value.lastPage = actuatorsResult.lastPage
    pagination.value.currentPage = actuatorsResult.page

    actuatorTypes.value = typesResult.data
    bedLocations.value = locationsResult.data
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- CRUD OPERATIONS ---
const saveActuator = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/actuators/${currentActuator.value.id}` : '/actuators'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = {
    name: currentActuator.value.name,
    actuatorTypeId: currentActuator.value.actuatorTypeId,
    bedLocationId: currentActuator.value.bedLocationId || null,
    relayPin: String(currentActuator.value.relayPin).trim(),
    maxDuration: currentActuator.value.maxDuration,
  }

  if (isEditing) {
    payload.slug = currentActuator.value.slug
  }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    toast(`Aktuator "${payload.name}" berhasil disimpan.`)
    fetchAllData()
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

const deleteActuator = async () => {
  if (!actuatorToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/actuators/${actuatorToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    toast(`Aktuator "${actuatorToDelete.value.name}" berhasil dihapus.`)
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
  currentActuator.value = {
    name: '',
    actuatorTypeId: '',
    bedLocationId: null,
    relayPin: '',
    maxDuration: 10,
  }
  isModalOpen.value = true
}

const openEditModal = (actuator) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'
  currentActuator.value = { ...actuator }
  isModalOpen.value = true
}

const openDeleteModal = (actuator) => {
  modalErrorMessage.value = ''
  actuatorToDelete.value = actuator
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
  const type = actuatorTypes.value.find((t) => t.id === id)
  return type ? type.typeName : 'N/A'
}

const getLocationNameById = (id) => {
  if (!id) return 'Global'
  const loc = bedLocations.value.find((l) => l.id === id)
  return loc ? loc.name : 'N/A'
}

// --- LIFECYCLE ---
onMounted(fetchAllData)
</script>
