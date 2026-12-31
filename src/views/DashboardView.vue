<template>
  <div>
    <PageHeader :title="greeting" subtitle="Selamat datang kembali di sistem manajemen Anda" />

    <AlertBox v-if="sensorError" class="mb-4" :retry="loadSensorData">{{ sensorError }}</AlertBox>

    <div class="grid items-start gap-6 xl:grid-cols-3">
      <div v-if="isLoading" class="card space-y-4 xl:col-span-2" aria-busy="true">
        <div class="skeleton h-6 w-1/3" />
        <div class="skeleton h-16" />
        <div class="skeleton h-64" />
      </div>

      <p v-else-if="!sensorData && !sensorError" class="card empty xl:col-span-2">
        Belum ada data sensor. Data muncul di sini setelah sensor mengirim pembacaan pertama.
      </p>

      <div v-else-if="sensorData" class="space-y-6 xl:col-span-2">
        <section class="card" aria-labelledby="air-title">
          <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="air-title" class="card-title">Udara (DHT)</h2>
            <ReadingTime :time="sensorData.dht?.timestamp" :now="now" />
          </div>
          <dl class="grid gap-4 sm:grid-cols-3">
            <div
              v-for="metric in AIR_METRICS"
              :key="metric.key"
              class="flex items-baseline justify-between gap-2 sm:block"
            >
              <dt class="text-sm text-gray-600">{{ metric.label }}</dt>
              <dd class="text-2xl font-bold tabular-nums text-gray-900 sm:text-3xl">
                {{ formatValue(sensorData.dht, metric) }}
              </dd>
            </div>
          </dl>
        </section>

        <section class="card" aria-labelledby="soil-title">
          <h2 id="soil-title" class="card-title mb-4">Tanah (NPK)</h2>
          <table class="w-full table-fixed text-left">
            <thead>
              <tr class="align-top">
                <th scope="col" class="w-2/5 pb-3 text-sm font-medium text-gray-600">Pengukuran</th>
                <th v-for="n in SOIL_SENSORS" :key="n.key" scope="col" class="pb-3 pl-3">
                  <span class="block font-semibold text-gray-900">{{ n.label }}</span>
                  <ReadingTime :time="sensorData[n.key]?.timestamp" :now="now" />
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="metric in SOIL_METRICS" :key="metric.key" class="border-t border-gray-200">
                <th scope="row" class="py-2.5 text-sm font-normal text-gray-600">
                  {{ metric.label }}
                </th>
                <td
                  v-for="n in SOIL_SENSORS"
                  :key="n.key"
                  class="py-2.5 pl-3 text-base font-semibold tabular-nums text-gray-900 sm:text-lg"
                >
                  {{ formatValue(sensorData[n.key], metric) }}
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>

      <section class="card" aria-labelledby="recommendation-title">
        <h2 id="recommendation-title" class="card-title mb-4">Rekomendasi Hari Ini</h2>
        <div v-if="isLoadingRecommendations" class="space-y-3" aria-busy="true">
          <div class="skeleton h-5 w-1/2" />
          <div class="skeleton h-10" />
        </div>
        <AlertBox v-else-if="recommendationError" :retry="loadRecommendations">
          {{ recommendationError }}
        </AlertBox>
        <p v-else-if="todaysRecommendations.length === 0" class="text-gray-600">
          Tidak ada rekomendasi untuk hari ini.
        </p>
        <ul v-else class="divide-y divide-gray-200">
          <li
            v-for="(rec, index) in todaysRecommendations"
            :key="index"
            class="py-3 first:pt-0 last:pb-0"
          >
            <div class="mb-1 flex items-center gap-2">
              <span class="font-semibold tabular-nums text-gray-900">{{ rec.Jam }}</span>
              <span :class="['badge', clusterBadge(rec.Cluster)]">{{ rec.Rekomendasi }}</span>
            </div>
            <p class="text-sm text-gray-700">{{ rec['Rekomendasi Perawatan'] }}</p>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import ReadingTime from '@/components/ReadingTime.vue'
import AlertBox from '@/components/ui/AlertBox.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { apiFetch } from '@/lib/api'
import { clusterBadge } from '@/lib/clusters'

const SENSOR_REFRESH_MS = 60 * 1000

const AIR_METRICS = [
  { key: 'viciTemperature', label: 'Temperatur Udara', unit: '°C' },
  { key: 'viciHumidity', label: 'Kelembapan Udara', unit: '%' },
  { key: 'viciLuminosity', label: 'Intensitas Cahaya', unit: ' Lux' },
]
const SOIL_SENSORS = [
  { key: 'npk1', label: 'NPK 1' },
  { key: 'npk2', label: 'NPK 2' },
]
const SOIL_METRICS = [
  { key: 'soilTemperature', label: 'Temperatur', unit: '°C' },
  { key: 'soilHumidity', label: 'Kelembapan', unit: '%' },
  { key: 'soilConductivity', label: 'Konduktivitas (EC)', unit: ' ppm' },
  { key: 'soilPh', label: 'pH', unit: '' },
  { key: 'soilNitrogen', label: 'Nitrogen (N)', unit: ' mg/kg' },
  { key: 'soilPhosphorus', label: 'Fosfor (P)', unit: ' mg/kg' },
  { key: 'soilPotassium', label: 'Kalium (K)', unit: ' mg/kg' },
]

const sensorData = ref(null)
const recommendations = ref([])
const isLoading = ref(true)
const isLoadingRecommendations = ref(true)
const sensorError = ref('')
const recommendationError = ref('')
const now = ref(new Date())
let clockInterval
let refreshInterval

// --- COMPUTED PROPERTIES ---
const greeting = computed(() => {
  const hour = now.value.getHours()
  if (hour < 11) return 'Selamat Pagi'
  if (hour < 15) return 'Selamat Siang'
  if (hour < 19) return 'Selamat Sore'
  return 'Selamat Malam'
})

const todaysRecommendations = computed(() => {
  const today = now.value.toLocaleDateString('en-CA') // YYYY-MM-DD in local time
  return recommendations.value.filter((rec) => rec.Tanggal === today)
})

const formatValue = (reading, { key, unit }) => {
  const value = reading?.[key]
  return value == null ? '-' : `${value.toLocaleString('id-ID')}${unit}`
}

// --- API FETCHING ---
const fetchSensorData = async () => {
  sensorData.value = (await apiFetch('/sensor-readings/latest')).data
  sensorError.value = ''
}

const loadSensorData = async () => {
  try {
    await fetchSensorData()
  } catch (error) {
    sensorError.value = error.message
  } finally {
    isLoading.value = false
  }
}

// Its own error: the recommendation service is separate and must not hide the sensors
const loadRecommendations = async () => {
  isLoadingRecommendations.value = true
  recommendationError.value = ''
  try {
    const response = await fetch(import.meta.env.VITE_RECOMMENDATION_API_URL, {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = await response.json()
    data.sort((a, b) => a.Jam.localeCompare(b.Jam))
    recommendations.value = data
  } catch (error) {
    console.error('Gagal mengambil rekomendasi:', error)
    recommendationError.value = 'Rekomendasi tidak dapat dimuat.'
  } finally {
    isLoadingRecommendations.value = false
  }
}

// --- LIFECYCLE HOOKS ---
onMounted(() => {
  loadSensorData()
  loadRecommendations()
  clockInterval = setInterval(() => (now.value = new Date()), 1000)
  // A failed refresh keeps the old values, their reading time shows the age
  refreshInterval = setInterval(() => fetchSensorData().catch(console.error), SENSOR_REFRESH_MS)
})

onUnmounted(() => {
  clearInterval(clockInterval)
  clearInterval(refreshInterval)
})
</script>
