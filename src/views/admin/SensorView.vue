<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Manage Sensors</h1>
        <p class="text-gray-500">Add, edit, or delete individual sensors.</p>
      </div>
      <div class="flex items-center space-x-4">
        <button
          @click="openAddModal"
          class="px-4 py-2 font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90"
        >
          Add New Sensor
        </button>
        <div class="text-right">
          <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
          <p class="text-gray-500">{{ currentDate }}</p>
        </div>
      </div>
    </div>

    <!-- Data Table -->
    <div class="bg-white rounded-xl shadow-md overflow-hidden">
      <table class="min-w-full">
        <thead class="bg-gray-50">
          <tr>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Name
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Public Name
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Type
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Location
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
            <td colspan="5" class="text-center py-10 text-gray-500">Loading sensors...</td>
          </tr>
          <tr v-else-if="errorMessage">
            <td colspan="5" class="text-center py-10 text-red-500">{{ errorMessage }}</td>
          </tr>
          <tr v-else-if="sensors.length === 0">
            <td colspan="5" class="text-center py-10 text-gray-500">No sensors found.</td>
          </tr>
          <tr v-for="sensor in sensors" :key="sensor.id">
            <td class="px-6 py-4 whitespace-nowrap font-medium">{{ sensor.name }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ sensor.publicName }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ getTypeNameById(sensor.sensorTypeId) }}</td>
            <td class="px-6 py-4 whitespace-nowrap">
              {{ getLocationNameById(sensor.bedLocationId) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <a
                href="#"
                @click.prevent="openEditModal(sensor)"
                class="text-indigo-600 hover:text-indigo-900"
                >Edit</a
              >
              <a
                href="#"
                @click.prevent="openDeleteModal(sensor)"
                class="ml-4 text-red-600 hover:text-red-900"
                >Delete</a
              >
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination Controls -->
    <div class="flex justify-between items-center mt-4" v-if="pagination.lastPage > 1">
      <span class="text-sm text-gray-700">
        Showing page {{ pagination.currentPage }} of {{ pagination.lastPage }}
      </span>
      <div>
        <button
          @click="changePage(pagination.currentPage - 1)"
          :disabled="pagination.currentPage <= 1"
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50"
        >
          Previous
        </button>
        <button
          @click="changePage(pagination.currentPage + 1)"
          :disabled="pagination.currentPage >= pagination.lastPage"
          class="ml-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div
      v-if="isModalOpen"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
        <h2 class="text-2xl font-bold mb-6">
          {{ modalMode === 'add' ? 'Add New Sensor' : 'Edit Sensor' }}
        </h2>
        <div
          v-if="modalErrorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ modalErrorMessage }}</span>
        </div>
        <form @submit.prevent="saveSensor">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="mb-4">
              <label for="name" class="block text-sm font-medium text-gray-700">Name *</label>
              <input
                type="text"
                id="name"
                v-model="currentSensor.name"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                required
              />
            </div>
            <div class="mb-4">
              <label for="publicName" class="block text-sm font-medium text-gray-700"
                >Public Name *</label
              >
              <input
                type="text"
                id="publicName"
                v-model="currentSensor.publicName"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                required
              />
            </div>
            <div class="mb-4">
              <label for="sensorTypeId" class="block text-sm font-medium text-gray-700"
                >Sensor Type *</label
              >
              <select
                id="sensorTypeId"
                v-model="currentSensor.sensorTypeId"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
                required
              >
                <option disabled value="">Select a type</option>
                <option v-for="type in sensorTypes" :key="type.id" :value="type.id">
                  {{ type.name }}
                </option>
              </select>
            </div>
            <div class="mb-4">
              <label for="bedLocationId" class="block text-sm font-medium text-gray-700"
                >Bed Location</label
              >
              <select
                id="bedLocationId"
                v-model="currentSensor.bedLocationId"
                class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              >
                <option :value="null">-- No Location (Global) --</option>
                <option v-for="loc in bedLocations" :key="loc.id" :value="loc.id">
                  {{ loc.name }}
                </option>
              </select>
            </div>
          </div>
          <div class="mb-6">
            <label for="description" class="block text-sm font-medium text-gray-700"
              >Description</label
            >
            <textarea
              id="description"
              v-model="currentSensor.desc"
              rows="4"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
            ></textarea>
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
        <p>Are you sure you want to delete the sensor "{{ sensorToDelete?.name }}"?</p>
        <div class="flex justify-end space-x-4 mt-6">
          <button
            @click="closeDeleteModal"
            class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            @click="deleteSensor"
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
import { ref, onMounted, onUnmounted } from 'vue'

// --- STATE MANAGEMENT ---
const sensors = ref([])
const sensorTypes = ref([])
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
const currentSensor = ref({})
const sensorToDelete = ref(null)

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
    error.errors = errorData.errors // Attach the validation errors array
    throw error
  }
  if (response.status === 204) return null
  return response.json()
}

// --- DATA FETCHING ---
const fetchAllData = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const params = new URLSearchParams({
      page: pagination.value.currentPage,
      limit: pagination.value.limit,
    })
    const [sensorsResult, typesResult, locationsResult] = await Promise.all([
      apiFetch(`/sensors?${params.toString()}`),
      apiFetch('/sensor-types'),
      apiFetch('/bed-locations'),
    ])

    sensors.value = sensorsResult.data
    pagination.value.lastPage = sensorsResult.lastPage
    pagination.value.currentPage = sensorsResult.page

    sensorTypes.value = typesResult.data
    bedLocations.value = locationsResult.data
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- ERROR HANDLING HELPER ---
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
const saveSensor = async () => {
  isSaving.value = true
  modalErrorMessage.value = '' // Clear previous errors
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/sensors/${currentSensor.value.id}` : '/sensors'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = {
    name: currentSensor.value.name,
    publicName: currentSensor.value.publicName,
    desc: currentSensor.value.desc,
    sensorTypeId: currentSensor.value.sensorTypeId,
    bedLocationId: currentSensor.value.bedLocationId || null,
  }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    fetchAllData()
  } catch (error) {
    setModalError(error)
  } finally {
    isSaving.value = false
  }
}

const deleteSensor = async () => {
  if (!sensorToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = '' // Clear previous errors
  try {
    await apiFetch(`/sensors/${sensorToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    fetchAllData()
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
  currentSensor.value = {
    name: '',
    publicName: '',
    desc: '',
    sensorTypeId: '',
    bedLocationId: null,
  }
  isModalOpen.value = true
}

const openEditModal = (sensor) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'
  currentSensor.value = { ...sensor }
  isModalOpen.value = true
}

const openDeleteModal = (sensor) => {
  modalErrorMessage.value = ''
  sensorToDelete.value = sensor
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
  const type = sensorTypes.value.find((t) => t.id === id)
  return type ? type.name : 'N/A'
}

const getLocationNameById = (id) => {
  if (!id) return 'Global'
  const loc = bedLocations.value.find((l) => l.id === id)
  return loc ? loc.name : 'N/A'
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

// --- LIFECYCLE ---
onMounted(() => {
  fetchAllData()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>
