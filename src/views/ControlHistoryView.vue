<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Riwayat Kontrol Aktuator</h1>
        <p class="text-gray-500">Lihat dan filter semua log kontrol aktuator</p>
      </div>
      <!-- Clock Display -->
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="bg-white p-4 rounded-xl shadow-md mb-8">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- Filter by Actuator -->
        <div>
          <label for="actuator-filter" class="block text-sm font-medium text-gray-700 mb-1"
            >Filter by Actuator</label
          >
          <select
            id="actuator-filter"
            v-model="filters.actuatorId"
            class="w-full p-2 border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
          >
            <option value="">All Actuators</option>
            <option v-for="actuator in actuators" :key="actuator.id" :value="actuator.id">
              {{ actuator.name }}
            </option>
          </select>
        </div>
        <!-- Filter by Date -->
        <div>
          <label for="date-filter" class="block text-sm font-medium text-gray-700 mb-1"
            >Filter by Date</label
          >
          <input
            type="text"
            id="date-filter"
            v-model="dateRange"
            placeholder="YYYY-MM-DD - YYYY-MM-DD"
            class="w-full p-2 border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
          />
        </div>
        <!-- Filter by Status -->
        <div>
          <label for="status-filter" class="block text-sm font-medium text-gray-700 mb-1"
            >Filter by Status</label
          >
          <select
            id="status-filter"
            v-model="filters.status"
            class="w-full p-2 border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
          >
            <option value="">All Statuses</option>
            <option value="ON">ON</option>
            <option value="OFF">OFF</option>
          </select>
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
              Timestamp
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Actuator Name
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Action
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Initiator
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <!-- Loading State -->
          <tr v-if="isLoading">
            <td colspan="4" class="text-center py-10 text-gray-500">Loading logs...</td>
          </tr>
          <!-- Error State -->
          <tr v-else-if="errorMessage">
            <td colspan="4" class="text-center py-10 text-red-500">{{ errorMessage }}</td>
          </tr>
          <!-- No Data State -->
          <tr v-else-if="logs.length === 0">
            <td colspan="4" class="text-center py-10 text-gray-500">No logs found.</td>
          </tr>
          <!-- Data Rows -->
          <tr v-for="log in logs" :key="log.id">
            <td class="px-6 py-4 whitespace-nowrap">{{ formatTimestamp(log.createdAt) }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ log.actuator?.name ?? 'N/A' }}</td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span
                :class="[
                  'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                  log.action === 'ON' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800',
                ]"
              >
                {{ log.action }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">{{ log.triggeredBy ?? 'System' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination Controls -->
    <div class="flex justify-between items-center mt-4">
      <span class="text-sm text-gray-700">
        Showing {{ pagination.from }} to {{ pagination.to }} of {{ pagination.total }} results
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
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue'

const logs = ref([])
const actuators = ref([])
const isLoading = ref(true)
const errorMessage = ref('')
const dateRange = ref('')
const currentTime = ref('')
const currentDate = ref('')
let timeInterval

const filters = ref({
  actuatorId: '',
  status: '',
  startDate: '',
  endDate: '',
})

const pagination = ref({
  currentPage: 1,
  limit: 10,
  total: 0,
  lastPage: 1,
  from: 0,
  to: 0,
})

const fetchActuators = async () => {
  const token = localStorage.getItem('authToken')
  if (!token) return

  try {
    const apiUrl = `${import.meta.env.VITE_API_URL}/api/actuators`
    const response = await fetch(apiUrl, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
    if (!response.ok) throw new Error('Failed to fetch actuators.')
    const result = await response.json()
    actuators.value = result.data
  } catch (error) {
    console.error('Error fetching actuators:', error)
  }
}

const fetchLogs = async () => {
  isLoading.value = true
  errorMessage.value = ''
  const token = localStorage.getItem('authToken')

  if (!token) {
    errorMessage.value = 'Authentication error. Please log in again.'
    isLoading.value = false
    return
  }

  const params = new URLSearchParams({
    page: pagination.value.currentPage,
    limit: pagination.value.limit,
    sort_field: 'createdAt',
    sort_direction: 'desc',
  })

  if (filters.value.actuatorId) params.append('actuatorId', filters.value.actuatorId)
  if (filters.value.status) params.append('status', filters.value.status)
  if (filters.value.startDate) params.append('startDate', filters.value.startDate)
  if (filters.value.endDate) params.append('endDate', filters.value.endDate)

  try {
    const apiUrl = `${import.meta.env.VITE_API_URL}/api/actuator-control-logs?${params.toString()}`
    const response = await fetch(apiUrl, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })

    const contentType = response.headers.get('content-type')
    if (!response.ok || !contentType || !contentType.includes('application/json')) {
      throw new Error(`Server returned an error or non-JSON response. Status: ${response.status}`)
    }

    const result = await response.json()

    if (Array.isArray(result.data) && result.total !== undefined) {
      logs.value = result.data
      pagination.value.total = result.total
      pagination.value.lastPage = result.lastPage
      pagination.value.currentPage = result.page

      const from = (result.page - 1) * result.perPage + 1
      const to = Math.min(result.page * result.perPage, result.total)
      pagination.value.from = from
      pagination.value.to = to
    } else {
      throw new Error('Received an unexpected data format from the server.')
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

const changePage = (page) => {
  if (page > 0 && page <= pagination.value.lastPage) {
    pagination.value.currentPage = page
    fetchLogs()
  }
}

const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'N/A'
  const date = new Date(timestamp)
  return date
    .toLocaleString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
    .replace(',', '')
}

// Function to update the time and date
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

watch(
  filters,
  () => {
    pagination.value.currentPage = 1
    fetchLogs()
  },
  { deep: true },
)

watch(dateRange, (newVal) => {
  if (!newVal || newVal.trim() === '') {
    filters.value.startDate = ''
    filters.value.endDate = ''
    return
  }

  const [startStr, endStr] = newVal.split(' - ').map((s) => s.trim())

  if (startStr) {
    // Create a date object representing the start of the day in the user's LOCAL timezone
    const localStartDate = new Date(startStr)
    console.log('Start Date:', localStartDate)
    localStartDate.setHours(0, 0, 0, 0) // Set to midnight local time
    console.log('Start Date2:', localStartDate)
    filters.value.startDate = localStartDate.toISOString() // Convert to UTC ISO string for the API
    console.log('Start Date:', filters.value.startDate)
  } else {
    filters.value.startDate = ''
  }

  if (endStr || startStr) {
    // Use the end date if available, otherwise use the start date
    const localEndDate = new Date(endStr || startStr)
    console.log('Start Date:', localEndDate)
    localEndDate.setHours(23, 59, 59, 999) // Set to the very end of the day local time
    filters.value.endDate = localEndDate.toISOString() // Convert to UTC ISO string for the API
    console.log('End Date:', filters.value.endDate)
  } else {
    filters.value.endDate = ''
  }
})

onMounted(() => {
  fetchLogs()
  fetchActuators()
  updateDateTime()
  // Update the clock every second
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  // Clear the interval when the component is destroyed to prevent memory leaks
  clearInterval(timeInterval)
})
</script>
