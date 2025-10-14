<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Pemeriksaan Kesehatan Perangkat</h1>
        <p class="text-gray-500">Periksa status sensor dan aktuator secara manual.</p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <div v-if="isLoading" class="text-center py-20 text-gray-500">Memuat perangkat...</div>
    <div
      v-if="errorMessage"
      class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
      role="alert"
    >
      <span class="block sm:inline">{{ errorMessage }}</span>
    </div>

    <!-- Devices Grid -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <!-- Sensors Card -->
      <div class="bg-white p-6 rounded-xl shadow-md">
        <h2 class="text-2xl font-bold text-gray-800 border-b pb-2 mb-4">Sensor</h2>
        <ul class="space-y-4 max-h-96 overflow-y-auto">
          <li
            v-for="sensor in sensors"
            :key="sensor.id"
            class="flex justify-between items-center p-2 rounded-lg hover:bg-gray-50"
          >
            <div>
              <p class="font-semibold text-gray-900">{{ sensor.name }}</p>
              <p class="text-sm text-gray-500">{{ sensor.publicName }}</p>
            </div>
            <div class="flex items-center space-x-4">
              <span
                :class="getStatusClass(sensor.status)"
                class="px-3 py-1 text-xs font-semibold rounded-full"
              >
                {{ sensor.status }}
              </span>
              <button
                @click="checkDevice('sensor', sensor)"
                :disabled="sensor.status === 'Memeriksa...'"
                class="px-4 py-2 text-sm font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90 disabled:bg-gray-400"
              >
                Periksa
              </button>
            </div>
          </li>
        </ul>
      </div>

      <!-- Actuators Card -->
      <div class="bg-white p-6 rounded-xl shadow-md">
        <h2 class="text-2xl font-bold text-gray-800 border-b pb-2 mb-4">Aktuator</h2>
        <ul class="space-y-4 max-h-96 overflow-y-auto">
          <li
            v-for="actuator in actuators"
            :key="actuator.id"
            class="flex justify-between items-center p-2 rounded-lg hover:bg-gray-50"
          >
            <div>
              <p class="font-semibold text-gray-900">{{ actuator.name }}</p>
              <p class="text-sm text-gray-500">Pin: {{ actuator.relayPin }}</p>
            </div>
            <div class="flex items-center space-x-4">
              <span
                :class="getStatusClass(actuator.status)"
                class="px-3 py-1 text-xs font-semibold rounded-full"
              >
                {{ actuator.status }}
              </span>
              <button
                @click="checkDevice('actuator', actuator)"
                :disabled="actuator.status === 'Memeriksa...'"
                class="px-4 py-2 text-sm font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90 disabled:bg-gray-400"
              >
                Periksa
              </button>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

// --- STATE MANAGEMENT ---
const sensors = ref([])
const actuators = ref([])
const isLoading = ref(true)
const errorMessage = ref('')

// Clock state
const currentTime = ref('')
const currentDate = ref('')
let timeInterval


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
    // Coba parsing error dari backend, jika tidak gunakan status text
    let errorData
    try {
      errorData = await response.json()
    } catch {
      // Jika respons bukan JSON, gunakan status text
      throw new Error(response.statusText)
    }
    throw new Error(
      errorData.error || errorData.message || `Permintaan API gagal: ${response.statusText}`,
    )
  }
  if (response.status === 204) return null
  return response.json()
}

// --- DATA FETCHING ---
const fetchDevices = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const [sensorsResult, actuatorsResult] = await Promise.all([
      apiFetch('/sensors'),
      apiFetch('/actuators'),
    ])

    // Asumsi API mengembalikan { data: [...] }
    sensors.value = sensorsResult.data.map((s) => ({
      ...s,
      status: 'Tidak Diketahui',
      type: 'Sensor',
    }))
    actuators.value = actuatorsResult.data.map((a) => ({
      ...a,
      status: 'Tidak Diketahui',
      type: 'Actuator',
    }))
  } catch (error) {
    errorMessage.value = `Gagal memuat perangkat: ${error.message}`
    setTimeout(() => (errorMessage.value = ''), 5000)
  } finally {
    isLoading.value = false
  }
}

// --- DEVICE CHECK LOGIC ---
const checkDevice = async (type, device) => {
  device.status = 'Memeriksa...'
  try {
    const result = await apiFetch(`/device-healths`, {
      method: 'POST',
      body: JSON.stringify({
        target: type === 'sensor' ? device.publicName : device.slug,
        type: type,
      }),
    })

    // Respons dari backend sudah berisi status
    // contoh: { "type": "check_response", "target": "npk_1", "status": "online", ... }
    device.status = result.status
  } catch (error) {
    // Jika pemanggilan API itu sendiri gagal (misalnya, timeout), backend mengembalikan struktur tertentu
    const errorData = JSON.parse(error.message || '{}')
    device.status = errorData.status || 'Error' // Gunakan status dari error backend, atau default 'Error'
    console.error(`Gagal memeriksa ${device.type} ${device.name}:`, error.message)
  }
}

// --- HELPERS ---
const getStatusClass = (status) => {
  switch (status) {
    case 'online':
      return 'bg-green-100 text-green-800' // Sesuaikan dengan respons backend (lowercase)
    case 'offline':
      return 'bg-red-100 text-red-800' // Sesuaikan dengan respons backend (lowercase)
    case 'Error':
      return 'bg-red-100 text-red-800'
    case 'Memeriksa...':
      return 'bg-yellow-100 text-yellow-800 animate-pulse'
    default:
      return 'bg-gray-100 text-gray-800'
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

// --- LIFECYCLE HOOKS ---
onMounted(() => {
  fetchDevices()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>
