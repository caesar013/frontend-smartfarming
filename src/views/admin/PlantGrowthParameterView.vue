<template>
  <div>
    <PageHeader
      title="Parameter Pertumbuhan Tanaman"
      subtitle="Kelola parameter pertumbuhan ideal untuk setiap tanaman dan fase."
    />

    <div class="mb-6">
      <label for="plant-filter" class="label">Pilih Tanaman untuk Dikelola</label>
      <select
        id="plant-filter"
        v-model="selectedPlantId"
        class="input md:w-1/3"
        :disabled="Object.values(isSaving).some(Boolean)"
      >
        <option :value="null" disabled>-- Silakan pilih tanaman --</option>
        <option v-for="plant in plants" :key="plant.id" :value="plant.id">{{ plant.name }}</option>
      </select>
    </div>

    <div v-if="isLoading" class="card space-y-3" aria-busy="true">
      <span class="sr-only">Memuat parameter...</span>
      <div v-for="row in 4" :key="row" class="skeleton h-10 w-full" />
    </div>
    <AlertBox v-else-if="errorMessage" :retry="fetchInitialData">{{ errorMessage }}</AlertBox>
    <p v-else-if="!selectedPlantId" class="empty">
      Belum ada tanaman. Tambahkan tanaman terlebih dahulu.
    </p>

    <div v-else class="space-y-6">
      <form
        v-for="stage in growthStages"
        :key="stage.id"
        class="card"
        @submit.prevent="saveParameters(stage)"
      >
        <h2 class="card-title mb-4">Fase {{ stage.name }}</h2>

        <AlertBox v-if="stageErrors[stage.id]" class="mb-4">{{ stageErrors[stage.id] }}</AlertBox>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <fieldset v-for="range in RANGES" :key="range.min" class="min-w-0">
            <legend class="label">{{ range.legend }}</legend>
            <div class="flex items-center gap-2">
              <input
                v-model="editableParameters[stage.id][range.min]"
                type="number"
                :step="range.step"
                class="input min-w-0"
                placeholder="Min"
                :aria-label="`${range.name} minimum fase ${stage.name}`"
              />
              <span aria-hidden="true">-</span>
              <input
                v-model="editableParameters[stage.id][range.max]"
                type="number"
                :step="range.step"
                class="input min-w-0"
                placeholder="Maks"
                :aria-label="`${range.name} maksimum fase ${stage.name}`"
              />
            </div>
          </fieldset>
        </div>

        <div class="mt-6 flex justify-end">
          <button type="submit" class="btn btn-primary" :disabled="isSaving[stage.id]">
            {{ isSaving[stage.id] ? 'Menyimpan...' : `Simpan Parameter ${stage.name}` }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import AlertBox from '@/components/ui/AlertBox.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { apiFetch } from '@/lib/api'
import { toast } from '@/lib/toast'

const RANGES = [
  { legend: 'Rentang Umur (hari)', name: 'Umur', min: 'minAge', max: 'maxAge' },
  { legend: 'EC Tanah (ppm)', name: 'EC tanah', min: 'minSoilEc', max: 'maxSoilEc' },
  {
    legend: 'Kelembapan Tanah (%)',
    name: 'Kelembapan tanah',
    min: 'minSoilHumidity',
    max: 'maxSoilHumidity',
  },
  { legend: 'pH Tanah', name: 'pH tanah', min: 'minPh', max: 'maxPh', step: '0.1' },
]

// --- STATE MANAGEMENT ---
const plants = ref([])
const growthStages = ref([])
const allParameters = ref([])
const editableParameters = ref({})
const route = useRoute()

const isLoading = ref(true)
const isSaving = ref({})
const errorMessage = ref('')
const stageErrors = ref({})
const selectedPlantId = ref(null)

// --- DATA FETCHING ---
const fetchInitialData = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const [plantsResult, stagesResult, paramsResult] = await Promise.all([
      apiFetch('/plants'),
      apiFetch('/growth-stages'),
      apiFetch('/plant-growth-parameters'),
    ])

    plants.value = plantsResult.data
    growthStages.value = stagesResult.data
    allParameters.value = paramsResult.data

    const newPlantId = parseInt(route.query.newPlantId, 10)
    selectedPlantId.value = newPlantId || plants.value[0]?.id || null
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- DATA PREPARATION ---
const prepareEditableData = () => {
  stageErrors.value = {}
  if (!selectedPlantId.value) {
    editableParameters.value = {}
    return
  }

  const newEditableParams = {}
  const plantParams = allParameters.value.filter((p) => p.plantId === selectedPlantId.value)

  growthStages.value.forEach((stage) => {
    const paramsForStage = plantParams.find((p) => p.growthStageId === stage.id)
    newEditableParams[stage.id] = paramsForStage
      ? { ...paramsForStage }
      : {
          plantId: selectedPlantId.value,
          growthStageId: stage.id,
          minAge: null,
          maxAge: null,
          minSoilEc: null,
          maxSoilEc: null,
          minSoilHumidity: null,
          maxSoilHumidity: null,
          minPh: null,
          maxPh: null,
        }
  })
  editableParameters.value = newEditableParams
}

// --- CRUD OPERATIONS ---
const saveParameters = async (stage) => {
  isSaving.value[stage.id] = true
  stageErrors.value[stage.id] = ''
  const paramsToSave = editableParameters.value[stage.id]

  const isEditing = !!paramsToSave.id
  const endpoint = isEditing
    ? `/plant-growth-parameters/${paramsToSave.id}`
    : '/plant-growth-parameters'
  const method = isEditing ? 'PATCH' : 'POST'

  const payload = {
    plantId: paramsToSave.plantId,
    growthStageId: paramsToSave.growthStageId,
    minAge: paramsToSave.minAge,
    maxAge: paramsToSave.maxAge,
    minSoilEc: paramsToSave.minSoilEc,
    maxSoilEc: paramsToSave.maxSoilEc,
    minSoilHumidity: paramsToSave.minSoilHumidity,
    maxSoilHumidity: paramsToSave.maxSoilHumidity,
    minPh: paramsToSave.minPh,
    maxPh: paramsToSave.maxPh,
  }

  try {
    const result = await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    // Take over only this phase: a refetch would discard what is typed in the other phases
    const saved = { ...payload, ...result.data }
    Object.assign(paramsToSave, saved)
    allParameters.value = [...allParameters.value.filter((p) => p.id !== saved.id), saved]
    const plantName = plants.value.find((p) => p.id === saved.plantId)?.name
    toast(`Parameter fase ${stage.name}${plantName ? ` "${plantName}"` : ''} berhasil disimpan.`)
  } catch (error) {
    stageErrors.value[stage.id] = error.message
  } finally {
    isSaving.value[stage.id] = false
  }
}

// --- LIFECYCLE & WATCHERS ---
onMounted(fetchInitialData)

watch(selectedPlantId, prepareEditableData)
</script>
