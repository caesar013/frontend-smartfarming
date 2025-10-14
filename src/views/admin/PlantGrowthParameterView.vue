<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Parameter Pertumbuhan Tanaman</h1>
        <p class="text-gray-500">Kelola parameter pertumbuhan ideal untuk setiap tanaman dan fase.</p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <!-- Plant Filter -->
    <div class="mb-6">
      <label for="plant-filter" class="block text-sm font-medium text-gray-700 mb-1"
        >Pilih Tanaman untuk Dikelola</label
      >
      <select
        id="plant-filter"
        v-model="selectedPlantId"
        class="w-full md:w-1/3 p-2 border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
      >
        <option :value="null" disabled>-- Silakan pilih tanaman --</option>
        <option v-for="plant in plants" :key="plant.id" :value="plant.id">{{ plant.name }}</option>
      </select>
    </div>

    <div v-if="isLoading" class="text-center py-20 text-gray-500">Memuat parameter...</div>
    <div v-else-if="errorMessage" class="text-center py-20 text-red-500">{{ errorMessage }}</div>
    <div v-else-if="!selectedPlantId" class="text-center py-20 text-gray-500">
      Silakan pilih tanaman untuk melihat parameternya.
    </div>

    <!-- Parameters Form -->
    <div v-else class="space-y-8">
      <!-- Global Message Display for this page -->
      <div
        v-if="formMessage"
        :class="[
          'px-4 py-3 rounded-lg relative',
          formMessageType === 'success' ? 'bg-green-100 border border-green-400 text-green-700' : 'bg-red-100 border border-red-400 text-red-700'
        ]"
        role="alert"
      >
        <span class="block sm:inline">{{ formMessage }}</span>
      </div>
      <form
        v-for="stage in growthStages"
        :key="stage.id"
        @submit.prevent="saveParameters(stage.id)"
        class="bg-white p-6 rounded-xl shadow-md"
      >
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Fase {{ stage.name }}</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <!-- Age Range -->
          <div class="col-span-1 md:col-span-2 lg:col-span-1">
            <label class="block text-sm font-medium text-gray-700">Rentang Umur (hari)</label>
            <div class="flex items-center space-x-2 mt-1">
              <input
                type="number"
                v-model="editableParameters[stage.id].minAge"
                class="w-full p-2 border border-gray-300 rounded-lg"
                placeholder="Min"
              />
              <span>-</span>
              <input
                type="number"
                v-model="editableParameters[stage.id].maxAge"
                class="w-full p-2 border border-gray-300 rounded-lg"
                placeholder="Maks"
              />
            </div>
          </div>

          <!-- Soil EC -->
          <div class="col-span-1 md:col-span-1">
            <label class="block text-sm font-medium text-gray-700">EC Tanah (ppm)</label>
            <div class="flex items-center space-x-2 mt-1">
              <input
                type="number"
                v-model="editableParameters[stage.id].minSoilEc"
                class="w-full p-2 border border-gray-300 rounded-lg"
                placeholder="Min"
              />
              <span>-</span>
              <input
                type="number"
                v-model="editableParameters[stage.id].maxSoilEc"
                class="w-full p-2 border border-gray-300 rounded-lg"
                placeholder="Maks"
              />
            </div>
          </div>

          <!-- Soil Humidity -->
          <div class="col-span-1 md:col-span-1">
            <label class="block text-sm font-medium text-gray-700">Kelembapan Tanah (%)</label>
            <div class="flex items-center space-x-2 mt-1">
              <input
                type="number"
                v-model="editableParameters[stage.id].minSoilHumidity"
                class="w-full p-2 border border-gray-300 rounded-lg"
                placeholder="Min"
              />
              <span>-</span>
              <input
                type="number"
                v-model="editableParameters[stage.id].maxSoilHumidity"
                class="w-full p-2 border border-gray-300 rounded-lg"
                placeholder="Maks"
              />
            </div>
          </div>

          <div class="col-span-1 md:col-span-1">
            <label class="block text-sm font-medium text-gray-700">pH Tanah</label>
            <div class="flex items-center space-x-2 mt-1">
              <input
                type="number"
                step="0.1"
                v-model="editableParameters[stage.id].minPh"
                class="w-full p-2 border border-gray-300 rounded-lg"
                placeholder="Min"
              />
              <span>-</span>
              <input
                type="number"
                step="0.1"
                v-model="editableParameters[stage.id].maxPh"
                class="w-full p-2 border border-gray-300 rounded-lg"
                placeholder="Maks"
              />
            </div>
          </div>
        </div>

        <div class="flex justify-end mt-6">
          <button
            type="submit"
            class="px-4 py-2 font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90"
            :disabled="isSaving[stage.id]"
          >
            {{ isSaving[stage.id] ? 'Menyimpan...' : `Simpan Parameter ${stage.name}` }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'

// --- STATE MANAGEMENT ---
const plants = ref([])
const growthStages = ref([])
const allParameters = ref([])
const editableParameters = ref({})
const route = useRoute()

const isLoading = ref(true)
const isSaving = ref({})
const errorMessage = ref('')
const formMessage = ref('')
const formMessageType = ref('error')
const selectedPlantId = ref(null)

// Clock state
const currentTime = ref('')
const currentDate = ref('')
let timeInterval

// --- API HELPER ---
const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('authToken')
  if (!token) {
    errorMessage.value = 'Kesalahan autentikasi.'
    return null
  }
  const response = await fetch(`${import.meta.env.VITE_API_URL}/api${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  if (!response.ok) {
    const errorData = await response.json()
    const error = new Error(errorData.message || `Permintaan API gagal: ${response.statusText}`)
    error.errors = errorData.errors // Lampirkan error validasi
    throw error
  }
  if (response.status === 204) return null
  return response.json()
}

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
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- DATA PREPARATION ---
const prepareEditableData = () => {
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

// --- MESSAGE HANDLING ---
const setFormMessage = (message, type = 'error') => {
    formMessage.value = message;
    formMessageType.value = type;
    setTimeout(() => {
        formMessage.value = '';
    }, 5000);
}

// --- CRUD OPERATIONS ---
const saveParameters = async (stageId) => {
  isSaving.value[stageId] = true
  formMessage.value = ''
  const paramsToSave = editableParameters.value[stageId]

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
  console.log('Menyimpan parameter dengan payload:', payload)

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    setFormMessage(`Parameter untuk fase ${growthStages.value.find((s) => s.id === stageId).name} berhasil disimpan!`, 'success')
    await fetchInitialData()
    prepareEditableData()
  } catch (error) {
    if (error.errors && Array.isArray(error.errors)) {
      setFormMessage(error.errors.map(e => e.message).join('; '));
    } else {
      setFormMessage(error.message);
    }
  } finally {
    isSaving.value[stageId] = false
  }
}

// --- CLOCK ---
const updateDateTime = () => {
  const now = new Date()
  currentTime.value =
    now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) +
    ' WIB'
  currentDate.value = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// --- LIFECYCLE & WATCHERS ---
onMounted(async () => {
  await fetchInitialData()

  const newPlantId = route.query.newPlantId
  if (newPlantId) {
    selectedPlantId.value = parseInt(newPlantId, 10)
  }

  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})

watch(selectedPlantId, prepareEditableData)
</script>
