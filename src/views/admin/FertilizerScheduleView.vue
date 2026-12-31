<template>
  <div>
    <PageHeader
      title="Manajemen Jadwal Pemupukan"
      subtitle="Atur jadwal pemupukan untuk setiap tanaman dan tahap pertumbuhannya."
    />

    <div class="mb-6">
      <label for="plant-filter" class="label">Pilih Tanaman untuk Dikelola</label>
      <select id="plant-filter" v-model="selectedPlantId" class="input md:w-1/3">
        <option :value="null" disabled>-- Silakan pilih tanaman --</option>
        <option v-for="plant in plants" :key="plant.id" :value="plant.id">{{ plant.name }}</option>
      </select>
    </div>

    <AlertBox v-if="errorMessage" class="mb-6" :retry="fetchInitialData">
      {{ errorMessage }}
    </AlertBox>

    <div v-if="isLoading && !selectedPlantId" class="card space-y-3" aria-busy="true">
      <span class="sr-only">Memuat jadwal...</span>
      <div v-for="row in 4" :key="row" class="skeleton h-4 w-3/4" />
    </div>

    <div v-else-if="selectedPlantId" class="space-y-8">
      <section v-for="stage in stageSections" :key="stage.id">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 class="card-title min-w-0 break-words">{{ stage.name }}</h2>
          <button
            type="button"
            class="btn btn-primary"
            :aria-label="`Tambah Jadwal tahap ${stage.name}`"
            @click="openAddModal(stage.id)"
          >
            <AppIcon name="plus" class="h-4 w-4" />
            Tambah Jadwal
          </button>
        </div>

        <DataTable
          :columns="['Hari Aplikasi', 'Pupuk', 'Jumlah', 'Aksi']"
          :loading="isLoading && stage.schedules.length > 0"
          :empty="stage.schedules.length === 0"
          empty-text="Belum ada jadwal untuk tahap ini."
        >
          <tr v-for="schedule in stage.schedules" :key="schedule.id">
            <td data-label="Hari Aplikasi">Hari ke-{{ schedule.dayOfApplication }}</td>
            <td data-label="Pupuk">{{ getFertilizerNameById(schedule.fertilizerId) }}</td>
            <td data-label="Jumlah">{{ schedule.amount }} {{ schedule.unit }}</td>
            <td>
              <RowActions
                :name="`jadwal ${describeSchedule(schedule)}`"
                @edit="openEditModal(schedule, stage.id)"
                @delete="openDeleteModal(schedule)"
              />
            </td>
          </tr>
        </DataTable>
      </section>
    </div>

    <p v-else-if="!errorMessage" class="empty">
      Belum ada tanaman. Tambahkan tanaman terlebih dahulu.
    </p>

    <AppModal
      v-if="isModalOpen"
      :title="modalMode === 'add' ? 'Tambah Jadwal Baru' : 'Ubah Jadwal'"
      :error="modalErrorMessage"
      @close="closeModal"
    >
      <form class="space-y-4" @submit.prevent="saveSchedule">
        <div>
          <label for="dayOfApplication" class="label">Hari Aplikasi *</label>
          <input
            id="dayOfApplication"
            v-model.number="currentSchedule.dayOfApplication"
            type="number"
            class="input"
            required
          />
        </div>
        <div>
          <label for="fertilizerId" class="label">Pupuk *</label>
          <select id="fertilizerId" v-model="currentSchedule.fertilizerId" class="input" required>
            <option disabled value="">Pilih pupuk</option>
            <option v-for="fert in fertilizers" :key="fert.id" :value="fert.id">
              {{ fert.name }}
            </option>
          </select>
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="amount" class="label">Jumlah *</label>
            <input
              id="amount"
              v-model.number="currentSchedule.amount"
              type="number"
              step="0.01"
              class="input"
              required
            />
          </div>
          <div>
            <label for="unit" class="label">Satuan *</label>
            <input id="unit" v-model="currentSchedule.unit" type="text" class="input" required />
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
      @confirm="deleteSchedule"
    >
      Apakah Anda yakin ingin menghapus jadwal ini?
    </ConfirmDialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import AlertBox from '@/components/ui/AlertBox.vue'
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
const plants = ref([])
const growthStages = ref([])
const fertilizers = ref([])
const plantGrowthParameters = ref([])
const fertilizerSchedules = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const selectedPlantId = ref(null)
const errorMessage = ref('')
const modalErrorMessage = ref('')

// Modal State
const isModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const modalMode = ref('add')
const currentSchedule = ref({})
const scheduleToDelete = ref(null)

// --- Data Fetching ---
const fetchInitialData = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const [plantsRes, stagesRes, fertilizersRes, paramsRes, schedulesRes] = await Promise.all([
      apiFetch('/plants'),
      apiFetch('/growth-stages'),
      apiFetch('/fertilizers'),
      apiFetch('/plant-growth-parameters'),
      apiFetch('/fertilizer-schedules'),
    ])

    plants.value = plantsRes.data
    growthStages.value = stagesRes.data
    fertilizers.value = fertilizersRes.data
    plantGrowthParameters.value = paramsRes.data
    fertilizerSchedules.value = schedulesRes.data
    selectedPlantId.value ??= plants.value[0]?.id ?? null
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- CRUD ---
const saveSchedule = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''

  // Find the corresponding plantGrowthParameterId
  const param = plantGrowthParameters.value.find(
    (p) =>
      p.plantId === selectedPlantId.value &&
      p.growthStageId === currentSchedule.value.growthStageId,
  )

  if (!param) {
    modalErrorMessage.value =
      'Parameter pertumbuhan untuk tanaman dan tahap ini belum diatur. Silakan atur terlebih dahulu.'
    isSaving.value = false
    return
  }

  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing
    ? `/fertilizer-schedules/${currentSchedule.value.id}`
    : '/fertilizer-schedules'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = {
    plantGrowthParameterId: param.id,
    fertilizerId: currentSchedule.value.fertilizerId,
    dayOfApplication: currentSchedule.value.dayOfApplication,
    amount: currentSchedule.value.amount,
    unit: currentSchedule.value.unit,
  }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    toast(
      `Jadwal ${describeSchedule(payload)} berhasil ${isEditing ? 'diperbarui' : 'ditambahkan'}.`,
    )
    fetchInitialData() // Refresh all data
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

const deleteSchedule = async () => {
  if (!scheduleToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/fertilizer-schedules/${scheduleToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    toast(`Jadwal ${describeSchedule(scheduleToDelete.value)} berhasil dihapus.`)
    fetchInitialData() // Refresh all data
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

// --- Modal Handlers ---
const openAddModal = (stageId) => {
  modalMode.value = 'add'
  modalErrorMessage.value = ''
  currentSchedule.value = {
    growthStageId: stageId, // Store stageId for finding the parameter later
    dayOfApplication: null,
    fertilizerId: '',
    amount: null,
    unit: '',
  }
  isModalOpen.value = true
}

const openEditModal = (schedule, stageId) => {
  modalMode.value = 'edit'
  modalErrorMessage.value = ''
  currentSchedule.value = { ...schedule, growthStageId: stageId }
  isModalOpen.value = true
}

const openDeleteModal = (schedule) => {
  scheduleToDelete.value = schedule
  modalErrorMessage.value = ''
  isDeleteModalOpen.value = true
}

const closeModal = () => (isModalOpen.value = false)
const closeDeleteModal = () => (isDeleteModalOpen.value = false)

// --- Helpers ---
const getSchedulesForStage = (stageId) => {
  if (!selectedPlantId.value) return []
  const paramIds = plantGrowthParameters.value
    .filter((p) => p.plantId === selectedPlantId.value && p.growthStageId === stageId)
    .map((p) => p.id)

  return fertilizerSchedules.value.filter((s) => paramIds.includes(s.plantGrowthParameterId))
}

const stageSections = computed(() =>
  growthStages.value.map((stage) => ({ ...stage, schedules: getSchedulesForStage(stage.id) })),
)

const getFertilizerNameById = (id) => {
  const fert = fertilizers.value.find((f) => f.id === id)
  return fert ? fert.name : 'Tidak Diketahui'
}

const describeSchedule = ({ fertilizerId, dayOfApplication }) =>
  `"${getFertilizerNameById(fertilizerId)}" hari ke-${dayOfApplication}`

// --- Lifecycle ---
onMounted(fetchInitialData)
</script>
