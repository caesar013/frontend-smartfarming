<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">{{ greeting }}</h1>
        <p class="text-gray-500">Selamat datang kembali di sistem manajemen Anda</p>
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
      <p class="text-gray-500">Memuat data sensor...</p>
    </div>

    <!-- Error State -->
    <div
      v-if="errorMessage"
      class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
      role="alert"
    >
      <span class="block sm:inline">{{ errorMessage }}</span>
    </div>

    <!-- Data Display Section -->
    <div v-if="sensorData" class="space-y-8">
      <!-- Sensor Data Cards -->
      <div>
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

      <!-- Today's Recommendations Card -->
      <div v-if="todaysRecommendations.length > 0" class="bg-white p-6 rounded-xl shadow-md">
        <h2 class="text-xl font-bold text-gray-800 border-b pb-2 mb-4">Rekomendasi Hari Ini</h2>
        <ul class="space-y-4 max-h-64 overflow-y-auto">
          <li
            v-for="(rec, index) in todaysRecommendations"
            :key="index"
            class="flex items-start space-x-4"
          >
            <div class="flex-shrink-0 w-24 text-right">
              <span class="font-semibold text-gray-800">{{ rec.Jam }}</span>
            </div>
            <div class="border-l-2 pl-4" :class="getClusterClass(rec.Cluster)">
              <p class="font-bold text-gray-900">{{ rec.Rekomendasi }}</p>
              <p class="text-gray-600">{{ rec['Rekomendasi Perawatan'] }}</p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'

const sensorData = ref(null)
const recommendations = ref([])
const isLoading = ref(true)
const errorMessage = ref('')
const currentTime = ref('')
const currentDate = ref('')
const activeFilter = ref('DHT')
let timeInterval

// --- COMPUTED PROPERTIES ---
const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 11) return 'Selamat Pagi'
  if (hour < 15) return 'Selamat Siang'
  if (hour < 19) return 'Selamat Sore'
  return 'Selamat Malam'
})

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

const todaysRecommendations = computed(() => {
  const today = new Date().toISOString().slice(0, 10) // Get today's date in YYYY-MM-DD format
  return recommendations.value.filter((rec) => rec.Tanggal === today)
})

// --- API FETCHING ---
const fetchSensorData = async () => {
  const token = localStorage.getItem('authToken')
  if (!token) throw new Error('Kesalahan autentikasi. Silakan masuk kembali.')

  const response = await fetch(`${import.meta.env.VITE_API_URL}/api/sensor-readings/latest`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  })

  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || 'Gagal mengambil data sensor.')
  }
  sensorData.value = result.data
}

const fetchRecommendations = async () => {
  const response = await fetch(`${import.meta.env.VITE_RECOMMENDATION_API_URL}`, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    console.error('Tidak dapat terhubung ke layanan rekomendasi.')
    return
  }
  const data = await response.json()
  data.sort((a, b) => a.Jam.localeCompare(b.Jam))
  recommendations.value = data
}

// --- HELPERS ---
const getClusterClass = (cluster) => {
  switch (cluster) {
    case 1:
      return 'border-yellow-500' // Pemupukan
    case 2:
      return 'border-red-500' // Suhu Tinggi
    case 3:
      return 'border-green-500' // Optimal
    default:
      return 'border-blue-500' // Penyiraman (Cluster 0)
  }
}

// --- CLOCK ---
const updateDateTime = () => {
  const now = new Date()
  currentTime.value =
    now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) +
    ' WIB'
  currentDate.value = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// --- LIFECYCLE HOOKS ---
onMounted(async () => {
  isLoading.value = true
  errorMessage.value = ''

  try {
    // Fetch both sensor data and recommendations at the same time
    await Promise.all([fetchSensorData(), fetchRecommendations()])
  } catch (error) {
    errorMessage.value = error.message
    console.error('Gagal mengambil data dasbor:', error)
    setTimeout(() => {
      errorMessage.value = ''
    }, 5000)
  } finally {
    isLoading.value = false
  }

  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>
