<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Manage Sensor Types</h1>
        <p class="text-gray-500">Add, edit, or delete master data for sensor types.</p>
      </div>
      <div class="flex items-center space-x-4">
        <button
          @click="openAddModal"
          class="px-4 py-2 font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90"
        >
          Add New Sensor Type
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
              Type Code
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Description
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
            <td colspan="4" class="text-center py-10 text-gray-500">Loading sensor types...</td>
          </tr>
          <tr v-else-if="errorMessage">
            <td colspan="4" class="text-center py-10 text-red-500">{{ errorMessage }}</td>
          </tr>
          <tr v-else-if="sensorTypes.length === 0">
            <td colspan="4" class="text-center py-10 text-gray-500">No sensor types found.</td>
          </tr>
          <tr v-for="type in sensorTypes" :key="type.id">
            <td class="px-6 py-4 whitespace-nowrap font-medium">{{ type.name }}</td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="px-2 py-1 font-mono text-xs text-purple-800 bg-purple-100 rounded-md">{{
                type.typeCode
              }}</span>
            </td>
            <td class="px-6 py-4 text-sm text-gray-600 max-w-md truncate">
              {{ type.description }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <a
                href="#"
                @click.prevent="openEditModal(type)"
                class="text-indigo-600 hover:text-indigo-900"
                >Edit</a
              >
              <a
                href="#"
                @click.prevent="openDeleteModal(type)"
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
          {{ modalMode === 'add' ? 'Add New Sensor Type' : 'Edit Sensor Type' }}
        </h2>
        <div
          v-if="modalErrorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ modalErrorMessage }}</span>
        </div>
        <form @submit.prevent="saveSensorType">
          <div class="mb-4">
            <label for="name" class="block text-sm font-medium text-gray-700">Name *</label>
            <input
              type="text"
              id="name"
              v-model="currentSensorType.name"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div class="mb-4">
            <label for="typeCode" class="block text-sm font-medium text-gray-700"
              >Type Code *</label
            >
            <input
              type="text"
              id="typeCode"
              v-model="currentSensorType.typeCode"
              class="mt-1 block w-full p-2 border border-gray-300 rounded-lg"
              required
            />
          </div>
          <div class="mb-6">
            <label for="description" class="block text-sm font-medium text-gray-700"
              >Description</label
            >
            <textarea
              id="description"
              v-model="currentSensorType.description"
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
        <p>Are you sure you want to delete the type "{{ sensorTypeToDelete?.name }}"?</p>
        <div class="flex justify-end space-x-4 mt-6">
          <button
            @click="closeDeleteModal"
            class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            @click="deleteSensorType"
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
const sensorTypes = ref([])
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
const currentSensorType = ref({})
const sensorTypeToDelete = ref(null)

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
const fetchSensorTypes = async () => {
  isLoading.value = true
  errorMessage.value = ''
  const params = new URLSearchParams({
    page: pagination.value.currentPage,
    limit: pagination.value.limit,
  })

  try {
    const result = await apiFetch(`/sensor-types?${params.toString()}`)
    sensorTypes.value = result.data
    pagination.value.lastPage = result.lastPage
    pagination.value.currentPage = result.page
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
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
const saveSensorType = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const isEditing = modalMode.value === 'edit'
  const endpoint = isEditing ? `/sensor-types/${currentSensorType.value.id}` : '/sensor-types'
  const method = isEditing ? 'PUT' : 'POST'

  const payload = {
    name: currentSensorType.value.name,
    typeCode: currentSensorType.value.typeCode,
    description: currentSensorType.value.description,
  }

  try {
    await apiFetch(endpoint, { method, body: JSON.stringify(payload) })
    closeModal()
    fetchSensorTypes()
  } catch (error) {
    setModalError(error)
  } finally {
    isSaving.value = false
  }
}

const deleteSensorType = async () => {
  if (!sensorTypeToDelete.value) return
  isSaving.value = true
  modalErrorMessage.value = ''
  try {
    await apiFetch(`/sensor-types/${sensorTypeToDelete.value.id}`, { method: 'DELETE' })
    closeDeleteModal()
    fetchSensorTypes()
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
  currentSensorType.value = { name: '', typeCode: '', description: '' }
  isModalOpen.value = true
}

const openEditModal = (type) => {
  modalErrorMessage.value = ''
  modalMode.value = 'edit'
  currentSensorType.value = { ...type }
  isModalOpen.value = true
}

const openDeleteModal = (type) => {
  modalErrorMessage.value = ''
  sensorTypeToDelete.value = type
  isDeleteModalOpen.value = true
}

const closeModal = () => (isModalOpen.value = false)
const closeDeleteModal = () => (isDeleteModalOpen.value = false)

// --- PAGINATION ---
const changePage = (page) => {
  if (page > 0 && page <= pagination.value.lastPage) {
    pagination.value.currentPage = page
    fetchSensorTypes()
  }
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
  fetchSensorTypes()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>
