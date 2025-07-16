<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Good Afternoon</h1>
        <p class="text-gray-500">Welcome back to your management system</p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex items-center space-x-4 mb-8">
      <button
        @click="activeFilter = 'NPK 1'"
        :class="[
          'px-4 py-2 text-sm font-semibold rounded-full',
          activeFilter === 'NPK 1' ? 'bg-brand-primary text-white' : 'bg-gray-200 text-gray-700',
        ]"
      >
        NPK 1
      </button>
      <button
        @click="activeFilter = 'NPK 2'"
        :class="[
          'px-4 py-2 text-sm font-semibold rounded-full',
          activeFilter === 'NPK 2' ? 'bg-brand-primary text-white' : 'bg-gray-200 text-gray-700',
        ]"
      >
        NPK 2
      </button>
      <button
        @click="activeFilter = 'DHT'"
        :class="[
          'px-4 py-2 text-sm font-semibold rounded-full',
          activeFilter === 'DHT' ? 'bg-brand-primary text-white' : 'bg-gray-200 text-gray-700',
        ]"
      >
        DHT
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-10">
      <p class="text-gray-500">Loading sensor data...</p>
    </div>

    <!-- Error State -->
    <div
      v-else-if="errorMessage"
      class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg"
      role="alert"
    >
      <p class="font-bold">Error</p>
      <p>{{ errorMessage }}</p>
    </div>

    <!-- Data Display Section -->
    <div v-else-if="sensorData">
      <!-- DHT Data View -->
      <div
        v-if="activeFilter === 'DHT'"
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <div class="bg-white p-6 rounded-2xl border-2 border-gray-200">
          <p class="text-4xl font-bold text-gray-800">
            {{ sensorData.dht?.viciTemperature ?? 'N/A' }}°C
          </p>
          <p class="text-gray-500 mt-1">Temperatur Udara</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border-2 border-gray-200">
          <p class="text-4xl font-bold text-gray-800">
            {{ sensorData.dht?.viciHumidity ?? 'N/A' }}%
          </p>
          <p class="text-gray-500 mt-1">Kelembapan Udara</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border-2 border-gray-200">
          <p class="text-4xl font-bold text-gray-800">
            {{ sensorData.dht?.viciLuminosity ?? 'N/A' }} Lux
          </p>
          <p class="text-gray-500 mt-1">Intensitas Cahaya</p>
        </div>
      </div>

      <!-- NPK Data View -->
      <div
        v-if="activeFilter.startsWith('NPK')"
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        <div class="bg-white p-6 rounded-2xl border-2 border-gray-200">
          <p class="text-4xl font-bold text-gray-800">
            {{ selectedNpkData?.soilTemperature ?? 'N/A' }}°C
          </p>
          <p class="text-gray-500 mt-1">Temperatur Tanah</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border-2 border-gray-200">
          <p class="text-4xl font-bold text-gray-800">
            {{ selectedNpkData?.soilHumidity ?? 'N/A' }}%
          </p>
          <p class="text-gray-500 mt-1">Kelembapan Tanah</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border-2 border-gray-200">
          <p class="text-4xl font-bold text-gray-800">
            {{ selectedNpkData?.soilConductivity ?? 'N/A' }} ppm
          </p>
          <p class="text-gray-500 mt-1">Konduktivitas Tanah (EC)</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border-2 border-gray-200">
          <p class="text-4xl font-bold text-gray-800">{{ selectedNpkData?.soilPh ?? 'N/A' }}</p>
          <p class="text-gray-500 mt-1">pH Tanah</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border-2 border-gray-200">
          <p class="text-4xl font-bold text-gray-800">
            {{ selectedNpkData?.soilNitrogen ?? 'N/A' }} mg/kg
          </p>
          <p class="text-gray-500 mt-1">Nitrogen (N)</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border-2 border-gray-200">
          <p class="text-4xl font-bold text-gray-800">
            {{ selectedNpkData?.soilPhosphorus ?? 'N/A' }} mg/kg
          </p>
          <p class="text-gray-500 mt-1">Fosfor (P)</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border-2 border-gray-200">
          <p class="text-4xl font-bold text-gray-800">
            {{ selectedNpkData?.soilPotassium ?? 'N/A' }} mg/kg
          </p>
          <p class="text-gray-500 mt-1">Kalium (K)</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'

const sensorData = ref(null)
const isLoading = ref(true)
const errorMessage = ref('')
const currentTime = ref('')
const currentDate = ref('')
const activeFilter = ref('DHT')
let timeInterval

const selectedNpkData = computed(() => {
  if (!sensorData.value) return null
  if (activeFilter.value === 'NPK 1') {
    return sensorData.value.npk1
  }
  if (activeFilter.value === 'NPK 2') {
    return sensorData.value.npk2
  }
  return null
})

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

// --- API FETCHING ---
const fetchData = async () => {
  isLoading.value = true
  errorMessage.value = ''
  const token = localStorage.getItem('authToken')

  if (!token) {
    setPageError(new Error('Authentication error. Please log in again.'))
    isLoading.value = false
    return
  }

  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/sensor-readings/latest`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    })

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || `API request failed: ${response.statusText}`)
      error.errors = errorData.errors
      throw error
    }

    const result = await response.json()
    sensorData.value = result.data
  } catch (error) {
    setPageError(error)
    console.error('Dashboard fetch error:', error)
  } finally {
    isLoading.value = false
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
  fetchData()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>
