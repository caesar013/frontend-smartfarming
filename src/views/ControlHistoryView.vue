<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Riwayat Kontrol Aktuator</h1>
        <p class="text-gray-500">Pantau dan saring log kontrol aktuator</p>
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
            >Saring berdasarkan Aktuator</label
          >
          <select
            id="actuator-filter"
            v-model="filters.actuatorId"
            class="w-full p-2 border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
          >
            <option value="">Semua Aktuator</option>
            <option v-for="actuator in actuators" :key="actuator.id" :value="actuator.id">
              {{ actuator.name }}
            </option>
          </select>
        </div>

        <div>
          <label for="date-filter" class="block text-sm font-medium text-gray-700 mb-1"
            >Saring berdasarkan Tanggal</label
          >
          <flat-pickr
            id="date-filter"
            v-model="dateRange"
            :config="flatpickrConfig"
            placeholder="Pilih rentang tanggal"
            class="w-full p-2 bg-white border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
          ></flat-pickr>
        </div>

        <div>
          <label for="status-filter" class="block text-sm font-medium text-gray-700 mb-1"
            >Saring berdasarkan Status</label
          >
          <select
            id="status-filter"
            v-model="filters.status"
            class="w-full p-2 border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
          >
            <option value="">Semua Status</option>
            <option value="ON">ON</option>
            <option value="OFF">OFF</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Page-level Error Display -->
    <div
      v-if="errorMessage"
      class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
      role="alert"
    >
      <span class="block sm:inline">{{ errorMessage }}</span>
    </div>

    <!-- Data Table -->
    <div class="bg-white rounded-xl shadow-md overflow-hidden">
      <table class="min-w-full">
        <thead class="bg-gray-50">
          <tr>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Waktu
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Nama Aktuator
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Aksi
            </th>
            <th
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Pemicu
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <!-- Loading State -->
          <tr v-if="isLoading">
            <td colspan="4" class="text-center py-10 text-gray-500">Memuat log...</td>
          </tr>
          <!-- No Data State -->
          <tr v-else-if="logs.length === 0 && !errorMessage">
            <td colspan="4" class="text-center py-10 text-gray-500">
              Tidak ada log yang ditemukan.
            </td>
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
            <td class="px-6 py-4 whitespace-nowrap">{{ log.triggeredBy ?? 'Sistem' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination Controls -->
    <div class="flex justify-between items-center mt-4">
      <span class="text-sm text-gray-700">
        Menampilkan {{ pagination.from }} hingga {{ pagination.to }} dari
        {{ pagination.total }} hasil
      </span>
      <div>
        <button
          @click="changePage(pagination.currentPage - 1)"
          :disabled="pagination.currentPage <= 1"
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50"
        >
          Sebelumnya
        </button>
        <button
          @click="changePage(pagination.currentPage + 1)"
          :disabled="pagination.currentPage >= pagination.lastPage"
          class="ml-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50"
        >
          Berikutnya
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue'
// --- BARU --- Impor flatpickr
import flatPickr from 'vue-flatpickr-component'
import 'flatpickr/dist/flatpickr.css'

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

// --- BARU --- Konfigurasi untuk flatpickr
const flatpickrConfig = ref({
  mode: 'range', // Mengaktifkan mode rentang tanggal
  dateFormat: 'Y-m-d', // Format tanggal yang dikirim ke server
  maxDate: new Date(), // Mencegah pemilihan tanggal di masa depan
})

const pagination = ref({
  currentPage: 1,
  limit: 10,
  total: 0,
  lastPage: 1,
  from: 0,
  to: 0,
})

// --- API HELPER ---
const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('authToken')
  if (!token) {
    throw new Error('Kesalahan autentikasi.')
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
    error.errors = errorData.errors
    throw error
  }
  return response.json()
}

// --- ERROR HANDLING ---
const setPageError = (error) => {
  if (error.errors && Array.isArray(error.errors) && error.errors.length > 0) {
    errorMessage.value = error.errors.map((e) => e.message).join('; ')
  } else {
    errorMessage.value = error.message
  }
  setTimeout(() => {
    errorMessage.value = ''
  }, 5000)
}

const fetchActuators = async () => {
  try {
    const result = await apiFetch('/actuators')
    actuators.value = result.data
  } catch (error) {
    console.error('Gagal mengambil data aktuator:', error)
    setPageError(error)
  }
}

const fetchLogs = async () => {
  isLoading.value = true
  errorMessage.value = ''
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
    const result = await apiFetch(`/actuator-control-logs?${params.toString()}`)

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
      throw new Error('Menerima format data yang tidak terduga dari server.')
    }
  } catch (error) {
    setPageError(error)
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
    .toLocaleString('id-ID', {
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

watch(
  filters,
  () => {
    pagination.value.currentPage = 1
    fetchLogs()
  },
  { deep: true },
)

watch(dateRange, (newVal) => {
  // flatpickr menghasilkan string seperti "2025-10-01 to 2025-10-14"
  if (newVal && newVal.includes(' to ')) {
    const [start, end] = newVal.split(' to ')
    filters.value.startDate = start
    filters.value.endDate = end
  } else if (!newVal) {
    // Menangani saat input tanggal dibersihkan
    filters.value.startDate = ''
    filters.value.endDate = ''
  }
})

onMounted(() => {
  fetchLogs()
  fetchActuators()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>
