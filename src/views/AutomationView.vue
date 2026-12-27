<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Status & Log Otomatisasi</h1>
        <p class="text-gray-500">Pantau dan kontrol sistem otomatis Anda.</p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <!-- Automation Systems Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <!-- Irrigation System -->
      <div class="bg-white p-6 rounded-xl shadow-md">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-2xl font-bold text-gray-800">Irigasi</h2>
          <div class="flex items-center space-x-4">
            <span
              :class="[
                'font-semibold',
                irrigation.status.isActive ? 'text-green-600' : 'text-red-600',
              ]"
            >
              {{ statusText(irrigation.status) }}
            </span>
            <label v-if="isAdmin" class="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                :checked="irrigation.status.isActive"
                :disabled="irrigation.status.isActive === undefined"
                @change="toggleStatus('irrigation')"
                class="sr-only peer"
                data-system="irrigation"
              />
              <div
                class="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-4 peer-focus:ring-blue-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"
              ></div>
            </label>
          </div>
        </div>
        <p class="text-sm text-gray-500 mb-4">
          Terakhir diperbarui: {{ formatTimestamp(irrigation.status.updatedAt) }}
        </p>

        <!-- Error Display for Irrigation -->
        <div
          v-if="irrigation.errorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ irrigation.errorMessage }}</span>
        </div>

        <h3 class="font-semibold text-gray-700 mb-2">Log</h3>
        <div class="overflow-y-auto h-64 border rounded-lg">
          <table class="min-w-full divide-y divide-gray-200">
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="irrigation.isLoading">
                <td class="text-center py-4">Memuat log...</td>
              </tr>
              <tr v-else-if="irrigation.logs.length === 0">
                <td class="text-center py-4">Tidak ada log yang ditemukan.</td>
              </tr>
              <tr v-for="log in irrigation.logs" :key="log.id">
                <td class="px-4 py-2 text-sm text-gray-800">{{ log.state }}</td>
                <td class="px-4 py-2 text-sm text-gray-500 text-right">
                  {{ formatTimestamp(log.executed_at) }}
                </td>
              </tr>
            </tbody>
          </table>
          <button
            v-if="irrigation.logs.length < irrigation.total"
            @click="loadMoreLogs('irrigation')"
            class="w-full py-2 text-sm font-semibold text-brand-primary hover:bg-gray-50"
          >
            Muat lebih banyak
          </button>
        </div>
      </div>

      <!-- Nutrition System -->
      <div class="bg-white p-6 rounded-xl shadow-md">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-2xl font-bold text-gray-800">Nutrisi</h2>
          <div class="flex items-center space-x-4">
            <span
              :class="[
                'font-semibold',
                nutrition.status.isActive ? 'text-green-600' : 'text-red-600',
              ]"
            >
              {{ statusText(nutrition.status) }}
            </span>
            <label v-if="isAdmin" class="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                :checked="nutrition.status.isActive"
                :disabled="nutrition.status.isActive === undefined"
                @change="toggleStatus('nutrition')"
                class="sr-only peer"
                data-system="nutrition"
              />
              <div
                class="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-4 peer-focus:ring-blue-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"
              ></div>
            </label>
          </div>
        </div>
        <p class="text-sm text-gray-500 mb-4">
          Terakhir diperbarui: {{ formatTimestamp(nutrition.status.updatedAt) }}
        </p>

        <div
          v-if="nutrition.errorMessage"
          class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
          role="alert"
        >
          <span class="block sm:inline">{{ nutrition.errorMessage }}</span>
        </div>

        <h3 class="font-semibold text-gray-700 mb-2">Log</h3>
        <div class="overflow-y-auto h-64 border rounded-lg">
          <table class="min-w-full divide-y divide-gray-200">
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-if="nutrition.isLoading">
                <td class="text-center py-4">Memuat log...</td>
              </tr>
              <tr v-else-if="nutrition.logs.length === 0">
                <td class="text-center py-4">Tidak ada log yang ditemukan.</td>
              </tr>
              <tr v-for="log in nutrition.logs" :key="log.id">
                <td class="px-4 py-2 text-sm text-gray-800">{{ log.state }}</td>
                <td class="px-4 py-2 text-sm text-gray-500 text-right">
                  {{ formatTimestamp(log.executed_at) }}
                </td>
              </tr>
            </tbody>
          </table>
          <button
            v-if="nutrition.logs.length < nutrition.total"
            @click="loadMoreLogs('nutrition')"
            class="w-full py-2 text-sm font-semibold text-brand-primary hover:bg-gray-50"
          >
            Muat lebih banyak
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { apiFetch } from '@/lib/api'
import { isAdmin } from '@/lib/session'

// --- STATE MANAGEMENT ---
const LOGS_STEP = 50
const newSystem = () => ({
  status: {},
  logs: [],
  total: 0,
  limit: LOGS_STEP,
  isLoading: true,
  errorMessage: '',
})
const irrigation = ref(newSystem())
const nutrition = ref(newSystem())

// Clock state
const currentTime = ref('')
const currentDate = ref('')
let timeInterval

// --- DATA FETCHING ---
const fetchLogs = async (system) => {
  const systemState = system === 'irrigation' ? irrigation : nutrition
  try {
    const result = await apiFetch(`/automation/${system}/logs?limit=${systemState.value.limit}`)
    systemState.value.logs = result.logs
    systemState.value.total = result.meta.total
  } catch (error) {
    // The backend answers 404 when there are no logs yet
    if (error.status !== 404) throw error
  }
}

const loadMoreLogs = async (system) => {
  const systemState = system === 'irrigation' ? irrigation : nutrition
  // A longer first page instead of page 2: new logs would shift the pages
  systemState.value.limit += LOGS_STEP
  try {
    await fetchLogs(system)
  } catch (error) {
    setSystemError(system, error)
  }
}

const fetchDataForSystem = async (system) => {
  const systemState = system === 'irrigation' ? irrigation : nutrition
  systemState.value.isLoading = true
  systemState.value.errorMessage = ''
  try {
    systemState.value.status = await apiFetch(`/automation/${system}/status`)
    await fetchLogs(system)
  } catch (error) {
    console.error(`Gagal mengambil data untuk ${system}:`, error)
    setSystemError(system, error)
  } finally {
    systemState.value.isLoading = false
  }
}

// --- ERROR HANDLING ---
const setSystemError = (system, error) => {
  const systemState = system === 'irrigation' ? irrigation : nutrition
  if (error.errors && Array.isArray(error.errors) && error.errors.length > 0) {
    systemState.value.errorMessage = error.errors.map((e) => e.message).join('; ')
  } else {
    systemState.value.errorMessage = error.message
  }
  setTimeout(() => {
    systemState.value.errorMessage = ''
  }, 5000)
}

// --- STATUS TOGGLE ---
const toggleStatus = async (system) => {
  const systemState = system === 'irrigation' ? irrigation : nutrition
  const newStatus = !systemState.value.status.isActive
  systemState.value.errorMessage = '' // Hapus error sebelumnya

  try {
    const result = await apiFetch(`/automation/${system}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: newStatus }),
    })
    systemState.value.status = { isActive: result.data.is_active, updatedAt: new Date() }
  } catch (error) {
    console.error(`Gagal mengubah status untuk ${system}:`, error)
    setSystemError(system, error)
    // Kembalikan status checkbox jika gagal
    const checkbox = document.querySelector(`input[type="checkbox"][data-system="${system}"]`)
    if (checkbox) checkbox.checked = !newStatus
  }
}

// --- HELPERS ---
const statusText = ({ isActive }) => {
  if (isActive === undefined) return 'Tidak Diketahui'
  return isActive ? 'Aktif' : 'Tidak Aktif'
}

const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'N/A'
  const date = new Date(timestamp)
  return date.toLocaleString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// --- JAM ---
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

// --- LIFECYCLE ---
onMounted(() => {
  fetchDataForSystem('irrigation')
  fetchDataForSystem('nutrition')
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>
