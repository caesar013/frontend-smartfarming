<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Planting Batch Management</h1>
        <p class="text-gray-500">
          View, add, and manage all planting batch records for each type of plant.
        </p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <!-- Filter and Add Button -->
    <div class="flex justify-between items-center mb-6">
      <div class="flex items-center space-x-4">
        <label for="plant-filter" class="text-sm font-medium text-gray-700">Plant:</label>
        <select
          id="plant-filter"
          v-model="filters.plantId"
          class="w-48 p-2 border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
        >
          <option value="">All Plants</option>
          <option v-for="plant in plants" :key="plant.id" :value="plant.id">
            {{ plant.name }}
          </option>
        </select>
      </div>
      <button
        v-if="filters.plantId"
        @click="openAddModal"
        class="px-4 py-2 font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90"
      >
        Add New Batch for {{ selectedPlantName }}
      </button>
    </div>

    <!-- Data Table -->
    <div class="bg-white rounded-xl shadow-md overflow-hidden">
      <table class="min-w-full">
        <thead class="bg-gray-50">
          <tr>
            <th
              v-if="!filters.plantId"
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Plant Name
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Planting Date
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Location
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Current Stage & Tasks
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Action
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr v-if="isLoading">
            <td :colspan="tableColspan" class="text-center py-10 text-gray-500">
              Loading batches...
            </td>
          </tr>
          <tr v-else-if="errorMessage">
            <td :colspan="tableColspan" class="text-center py-10 text-red-500">
              {{ errorMessage }}
            </td>
          </tr>
          <tr v-else-if="batches.length === 0">
            <td :colspan="tableColspan" class="text-center py-10 text-gray-500">
              No batches found.
            </td>
          </tr>
          <tr v-for="batch in batches" :key="batch.id">
            <td
              v-if="!filters.plantId"
              class="px-6 py-4 whitespace-nowrap font-medium text-gray-900"
            >
              {{ batch.plant.name }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">{{ formatDate(batch.plantingDate) }}</td>
            <td class="px-6 py-4">
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="loc in batch.locations"
                  :key="loc.id"
                  class="px-2 py-1 text-xs font-semibold text-gray-700 bg-gray-200 rounded-full"
                >
                  {{ loc.name }}
                </span>
              </div>
            </td>
            <td class="px-6 py-4 align-top">
              <div v-if="batch.dailyStatus">
                <div class="flex items-center space-x-2">
                  <span
                    :class="[
                      'px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full',
                      batch.dailyStatus.stageName === 'Generative'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800',
                    ]"
                  >
                    {{ batch.dailyStatus.stageName }}
                  </span>
                  <span class="text-sm text-gray-500">Day {{ batch.dailyStatus.age }}</span>
                </div>

                <div
                  v-if="batch.dailyStatus.tasks && batch.dailyStatus.tasks.length > 0"
                  class="mt-2 flex flex-col items-start space-y-1"
                >
                  <span
                    v-for="task in batch.dailyStatus.tasks"
                    :key="task.id"
                    class="px-2 py-1 text-xs font-semibold text-gray-700 bg-gray-200 rounded-full"
                  >
                    ✅ {{ task.fertilizer.name }}: {{ task.amount }} {{ task.unit }}
                  </span>
                </div>

                <div v-else class="text-xs text-gray-500 mt-2">No tasks scheduled for today.</div>
              </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <a
                href="#"
                @click.prevent="openEditModal(batch)"
                class="text-indigo-600 hover:text-indigo-900"
                >Edit</a
              >
              <a
                href="#"
                @click.prevent="openDeleteModal(batch)"
                class="ml-4 text-red-600 hover:text-red-900"
                >Delete</a
              >
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Add/Edit Modal -->
    <div
      v-if="isModalOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
        <h2 class="text-2xl font-bold mb-6">
          {{ modalMode === 'add' ? 'Add New Planting Batch' : 'Edit Planting Batch' }}
        </h2>
        <div
          v-if="modalErrorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ modalErrorMessage }}</span>
        </div>
        <form @submit.prevent="saveBatch">
          <div class="mb-4">
            <label for="plantingDate" class="block text-sm font-medium text-gray-700"
              >Planting Date *</label
            >
            <input
              type="date"
              id="plantingDate"
              v-model="currentBatch.plantingDate"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div class="mb-4">
            <label for="plant" class="block text-sm font-medium text-gray-700">Plant *</label>
            <select
              id="plant"
              v-model="currentBatch.plantId"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            >
              <option disabled value="">Select a plant</option>
              <option v-for="plant in plants" :key="plant.id" :value="plant.id">
                {{ plant.name }}
              </option>
            </select>
          </div>
          <div class="mb-4">
            <label for="bedLocations" class="block text-sm font-medium text-gray-700"
              >Bed Locations *</label
            >
            <div class="mt-1 p-2 border border-gray-300 rounded-lg">
              <div class="flex flex-wrap gap-2 mb-2" v-if="currentBatch.locationIds.length > 0">
                <span
                  v-for="locId in currentBatch.locationIds"
                  :key="locId"
                  class="flex items-center px-3 py-1 bg-gray-200 text-gray-800 rounded-full text-sm"
                >
                  {{ getLocationNameById(locId) }}
                  <button
                    type="button"
                    @click="removeLocation(locId)"
                    class="ml-2 text-red-500 hover:text-red-700 font-bold"
                  >
                    &times;
                  </button>
                </span>
              </div>
              <select v-model="locationToAdd" class="w-full border-none focus:ring-0">
                <option :value="null" disabled>Add a location...</option>
                <option v-for="loc in availableLocations" :key="loc.id" :value="loc.id">
                  {{ loc.name }}
                </option>
              </select>
            </div>
          </div>
          <div v-if="modalMode === 'edit'" class="mb-6">
            <label for="harvestDate" class="block text-sm font-medium text-gray-700"
              >Harvest Date</label
            >
            <input
              type="date"
              id="harvestDate"
              v-model="currentBatch.harvestDate"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div class="flex justify-end space-x-4">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-opacity-90"
              :disabled="isSaving"
            >
              {{ isSaving ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div
      v-if="isDeleteModalOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
        <h2 class="text-xl font-bold mb-4">Confirm Deletion</h2>
        <div
          v-if="modalErrorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ modalErrorMessage }}</span>
        </div>
        <p>
          Are you sure you want to delete the batch for "{{ batchToDelete?.plant.name }}" planted on
          {{ formatDate(batchToDelete?.plantingDate) }}?
        </p>
        <div class="flex justify-end space-x-4 mt-6">
          <button
            @click="closeDeleteModal"
            class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            @click="deleteBatch"
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            :disabled="isSaving"
          >
            {{ isSaving ? 'Deleting...' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed, onUnmounted } from 'vue'

// --- STATE MANAGEMENT ---
const batches = ref([])
const plants = ref([])
const bedLocations = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const errorMessage = ref('')
const modalErrorMessage = ref('')
const filters = ref({ plantId: '' })
const pagination = ref({ currentPage: 1, limit: 10 })
const locationToAdd = ref(null)

// Modal state
const isModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const modalMode = ref('add')
const currentBatch = ref({ plantId: '', plantingDate: '', locationIds: [], harvestDate: null })
const batchToDelete = ref(null)

// Clock state
const currentTime = ref('')
const currentDate = ref('')
let timeInterval

// --- API HELPER ---
const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('authToken')
  if (!token) {
    errorMessage.value = 'Authentication error.'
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
    const error = new Error(errorData.message || `API request failed: ${response.statusText}`)
    error.errors = errorData.errors
    throw error
  }
  if (response.status === 204) return null
  return response.json()
}

// --- DATA FETCHING ---
const fetchBatches = async () => {
  isLoading.value = true
  errorMessage.value = ''
  const params = new URLSearchParams({
    page: pagination.value.currentPage,
    limit: pagination.value.limit,
  })
  if (filters.value.plantId) params.append('plantId', filters.value.plantId)

  try {
    const result = await apiFetch(`/planting-batches?${params.toString()}`)
    batches.value = result.data
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

const fetchPlants = async () => {
  try {
    const result = await apiFetch('/plants')
    plants.value = result.data
  } catch (error) {
    console.error('Failed to fetch plants:', error)
  }
}

const fetchBedLocations = async () => {
  try {
    const result = await apiFetch('/bed-locations')
    bedLocations.value = result.data
  } catch (error) {
    console.error('Failed to fetch bed locations:', error)
  }
}

// --- ERROR HANDLING ---
const setModalError = (error) => {
  if (error.errors && Array.isArray(error.errors) && error.errors.length > 0) {
    modalErrorMessage.value = error.errors.map((e) => e.message).join('; ')
  } else {
    modalErrorMessage.value = error.message
  }
  setTimeout(() => {
    modalErrorMessage.value = ''
  }, 5000)
}

// --- CRUD OPERATIONS ---
const saveBatch = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/planting-batches/${currentBatch.value.id}` : '/planting-batches'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = {
    plantId: currentBatch.value.plantId,
    plantingDate: currentBatch.value.plantingDate,
    locations: currentBatch.value.locationIds,
  }

  if (currentBatch.value.harvestDate) {
    payload.harvestDate = currentBatch.value.harvestDate
  }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    fetchBatches()
  } catch (error) {
    setModalError(error)
  } finally {
    isSaving.value = false
  }
}

const deleteBatch = async () => {
  if (!batchToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/planting-batches/${batchToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    fetchBatches()
  } catch (error) {
    setModalError(error)
  } finally {
    isSaving.value = false
  }
}

// --- MODAL HANDLERS ---
const openAddModal = () => {
  modalErrorMessage.value = ''
  modalMode.value = 'add'
  currentBatch.value = {
    plantId: filters.value.plantId || '',
    plantingDate: new Date().toISOString().split('T')[0],
    locationIds: [],
    harvestDate: null,
  }
  isModalOpen.value = true
}

const openEditModal = (batch) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'

  // **FIXED**: To avoid reactivity issues, find the original, complete batch object from our master list.
  const originalBatch = batches.value.find(b => b.id === batch.id)
  
  if (!originalBatch) {
    setModalError({ message: "Could not find batch data to edit." });
    return;
  }

  currentBatch.value = {
    id: originalBatch.id,
    plantId: originalBatch.plantId, // Use the top-level plantId from the original object
    plantingDate: originalBatch.plantingDate ? originalBatch.plantingDate.split('T')[0] : '',
    harvestDate: originalBatch.harvestDate ? originalBatch.harvestDate.split('T')[0] : null,
    locationIds: Array.isArray(originalBatch.locations) ? originalBatch.locations.map((loc) => loc.id) : [],
  }
  isModalOpen.value = true
}

const openDeleteModal = (batch) => {
  modalErrorMessage.value = ''
  batchToDelete.value = batch
  isDeleteModalOpen.value = true
}

const closeModal = () => (isModalOpen.value = false)
const closeDeleteModal = () => (isDeleteModalOpen.value = false)

// --- COMPUTED & HELPERS ---
const selectedPlantName = computed(() => {
  const selected = plants.value.find((p) => p.id === filters.value.plantId)
  return selected ? selected.name : 'All Plants'
})

const tableColspan = computed(() => (filters.value.plantId ? 5 : 6))

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  const userTimezoneOffset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() + userTimezoneOffset).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

const getLocationNameById = (id) => {
  const loc = bedLocations.value.find((l) => l.id === id)
  return loc ? loc.name : ''
}

const availableLocations = computed(() => {
  return bedLocations.value.filter((loc) => !currentBatch.value.locationIds.includes(loc.id))
})

const removeLocation = (idToRemove) => {
  currentBatch.value.locationIds = currentBatch.value.locationIds.filter((id) => id !== idToRemove)
}

// --- CLOCK ---
const updateDateTime = () => {
  const now = new Date()
  currentTime.value =
    now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) +
    ' WIB'
  currentDate.value = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// --- LIFECYCLE & WATCHERS ---
onMounted(() => {
  fetchBatches()
  fetchPlants()
  fetchBedLocations()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => clearInterval(timeInterval))

watch(filters, fetchBatches, { deep: true })

watch(locationToAdd, (newId) => {
  if (newId && !currentBatch.value.locationIds.includes(newId)) {
    currentBatch.value.locationIds.push(newId)
  }
  locationToAdd.value = null
})
</script>
