<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Sensor History Data</h1>
        <p class="text-gray-500">Analyze historical data from your sensors</p>
      </div>
      <div class="flex items-center space-x-4">
        <!-- Time Range Filters -->
        <div class="flex items-center space-x-2">
          <button
            @click="setTimeRange('HOURLY')"
            :class="[
              'px-4 py-2 text-sm font-semibold rounded-full',
              filters.range.time_range === 'HOURLY'
                ? 'bg-brand-primary text-white'
                : 'bg-gray-200 text-gray-700',
            ]"
          >
            Hourly
          </button>
          <button
            @click="setTimeRange('DAILY')"
            :class="[
              'px-4 py-2 text-sm font-semibold rounded-full',
              filters.range.time_range === 'DAILY'
                ? 'bg-brand-primary text-white'
                : 'bg-gray-200 text-gray-700',
            ]"
          >
            Daily
          </button>
        </div>
        <!-- Date Range Picker -->
        <div class="relative">
          <flat-pickr
            v-model="dateRange"
            :config="flatpickrConfig"
            class="w-64 p-2 border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
            placeholder="Enter a date range"
          ></flat-pickr>
        </div>
        <div class="text-right">
          <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
          <p class="text-gray-500">{{ currentDate }}</p>
        </div>
      </div>
    </div>
    <!-- Loading / Error / No Data States -->
    <div v-if="isLoading" class="text-center py-20 text-gray-500">Loading chart data...</div>
    <div v-else-if="errorMessage" class="text-center py-20 text-red-500">{{ errorMessage }}</div>
    <div v-else-if="!hasData" class="text-center py-20 text-gray-500">
      No data available for the selected period.
    </div>

    <!-- Chart Display -->
    <div v-else class="space-y-8">
      <!-- DHT Chart -->
      <div class="bg-white p-6 rounded-xl shadow-md">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-bold text-gray-800">Sensor DHT</h2>
          <div class="flex items-center space-x-2">
            <button
              @click="activeDhtMetric = 'viciTemperature'"
              :class="[
                'px-4 py-2 text-sm font-semibold rounded-full',
                activeDhtMetric === 'viciTemperature'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Temperature
            </button>
            <button
              @click="activeDhtMetric = 'viciHumidity'"
              :class="[
                'px-4 py-2 text-sm font-semibold rounded-full',
                activeDhtMetric === 'viciHumidity'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Humidity
            </button>
            <button
              @click="activeDhtMetric = 'viciLuminosity'"
              :class="[
                'px-4 py-2 text-sm font-semibold rounded-full',
                activeDhtMetric === 'viciLuminosity'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Luminosity
            </button>
          </div>
        </div>
        <div style="height: 300px">
          <Line :data="dhtChartData" :options="chartOptions" />
        </div>
      </div>

      <!-- NPK 1 Chart -->
      <div class="bg-white p-6 rounded-xl shadow-md">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-bold text-gray-800">Sensor NPK 1</h2>
          <div class="flex items-center space-x-2 flex-wrap gap-2">
            <button
              @click="activeNpk1Metric = 'soilTemperature'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk1Metric === 'soilTemperature'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Temperature
            </button>
            <button
              @click="activeNpk1Metric = 'soilHumidity'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk1Metric === 'soilHumidity'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Humidity
            </button>
            <button
              @click="activeNpk1Metric = 'soilPh'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk1Metric === 'soilPh'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              pH
            </button>
            <button
              @click="activeNpk1Metric = 'soilConductivity'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk1Metric === 'soilConductivity'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              EC
            </button>
            <button
              @click="activeNpk1Metric = 'soilNitrogen'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk1Metric === 'soilNitrogen'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Nitrogen
            </button>
            <button
              @click="activeNpk1Metric = 'soilPhosphorus'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk1Metric === 'soilPhosphorus'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Phosphorus
            </button>
            <button
              @click="activeNpk1Metric = 'soilPotassium'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk1Metric === 'soilPotassium'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Potassium
            </button>
          </div>
        </div>
        <div style="height: 300px">
          <Line :data="npk1ChartData" :options="chartOptions" />
        </div>
      </div>

      <!-- NPK 2 Chart -->
      <div class="bg-white p-6 rounded-xl shadow-md">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-bold text-gray-800">Sensor NPK 2</h2>
          <div class="flex items-center space-x-2 flex-wrap gap-2">
            <button
              @click="activeNpk2Metric = 'soilTemperature'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk2Metric === 'soilTemperature'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Temperature
            </button>
            <button
              @click="activeNpk2Metric = 'soilHumidity'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk2Metric === 'soilHumidity'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Humidity
            </button>
            <button
              @click="activeNpk2Metric = 'soilPh'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk2Metric === 'soilPh'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              pH
            </button>
            <button
              @click="activeNpk2Metric = 'soilConductivity'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk2Metric === 'soilConductivity'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              EC
            </button>
            <button
              @click="activeNpk2Metric = 'soilNitrogen'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk2Metric === 'soilNitrogen'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Nitrogen
            </button>
            <button
              @click="activeNpk2Metric = 'soilPhosphorus'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk2Metric === 'soilPhosphorus'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Phosphorus
            </button>
            <button
              @click="activeNpk2Metric = 'soilPotassium'"
              :class="[
                'px-3 py-1 text-sm font-semibold rounded-full',
                activeNpk2Metric === 'soilPotassium'
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-200 text-gray-700',
              ]"
            >
              Potassium
            </button>
          </div>
        </div>
        <div style="height: 300px">
          <Line :data="npk2ChartData" :options="chartOptions" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Filler,
} from 'chart.js'
import flatPickr from 'vue-flatpickr-component'
import 'flatpickr/dist/flatpickr.css'

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Filler,
)

// --- Component State ---
const isLoading = ref(true)
const errorMessage = ref('')
const dhtData = ref([])
const npk1Data = ref([])
const npk2Data = ref([])
const activeDhtMetric = ref('viciTemperature')
const activeNpk1Metric = ref('soilTemperature')
const activeNpk2Metric = ref('soilTemperature')

const filters = ref({
  sensor: ['dht', 'npk1', 'npk2'], // Fetch all sensor data at once
  metric: [], // Metrics are not needed in the query if we fetch all
  range: { start: '', end: '', time_range: 'DAILY' },
})

const dateRange = ref('')
const currentTime = ref('')
const currentDate = ref('')
let timeInterval

const flatpickrConfig = {
  mode: 'range',
  dateFormat: 'Y-m-d',
}

// --- API Fetching ---
const fetchData = async () => {
  isLoading.value = true
  errorMessage.value = ''
  const token = localStorage.getItem('authToken')
  if (!token) {
    errorMessage.value = 'Authentication error.'
    isLoading.value = false
    return
  }

  const params = new URLSearchParams()
  filters.value.sensor.forEach((s) => params.append('sensor[]', s))
  if (filters.value.range.start) params.append('range[start]', filters.value.range.start)
  if (filters.value.range.end) params.append('range[end]', filters.value.range.end)
  if (filters.value.range.time_range)
    params.append('range[time_range]', filters.value.range.time_range)

  try {
    const apiUrl = `${import.meta.env.VITE_API_URL}/api/sensor-readings/search?${params.toString()}`
    const response = await fetch(apiUrl, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
    if (!response.ok) throw new Error('Failed to fetch sensor history.')
    const result = await response.json()

    dhtData.value = result.data?.dht || []
    npk1Data.value = result.data?.npk1 || []
    npk2Data.value = result.data?.npk2 || []
  } catch (error) {
    errorMessage.value = error.message
    console.error('Error fetching sensor history:', error)
  } finally {
    isLoading.value = false
  }
}

// --- Charting Logic (Computed Properties) ---
const hasData = computed(
  () => dhtData.value.length > 0 || npk1Data.value.length > 0 || npk2Data.value.length > 0,
)

const createChartData = (data, activeMetricKey) => {
  if (!data || data.length === 0) {
    return { labels: [], datasets: [] }
  }
  const labels = data.map((item) => {
    if (filters.value.range.time_range === 'HOURLY') {
      const date = new Date(item.date)
      date.setHours(item.hour)
      return date.toLocaleTimeString('en-GB', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    } else {
      const date = new Date(item.date)
      return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    }
  })
  const dataPoints = data.map((item) => item[activeMetricKey])
  return {
    labels,
    datasets: [
      {
        label: activeMetricKey,
        data: dataPoints,
        borderColor: '#16423C',
        backgroundColor: 'rgba(22, 66, 60, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  }
}

const dhtChartData = computed(() => createChartData(dhtData.value, activeDhtMetric.value))
const npk1ChartData = computed(() => createChartData(npk1Data.value, activeNpk1Metric.value))
const npk2ChartData = computed(() => createChartData(npk2Data.value, activeNpk2Metric.value))

const chartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  scales: { y: { beginAtZero: false } },
  plugins: { legend: { display: false } },
})

// --- Filter Handlers ---
const setTimeRange = (range) => {
  filters.value.range.time_range = range
}

// --- Clock Logic ---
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

// --- Lifecycle and Watchers ---
onMounted(() => {
  fetchData()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})

watch(() => filters.value.range, fetchData, { deep: true })

watch(dateRange, (newVal) => {
  if (newVal && newVal.includes(' to ')) {
    const [start, end] = newVal.split(' to ')
    const localStartDate = new Date(start)
    localStartDate.setHours(0, 0, 0, 0) // Set to midnight local time
    filters.value.range.start = localStartDate.toISOString() // Convert to UTC ISO string for the API

    const localEndDate = new Date(end)
    localEndDate.setHours(23, 59, 59, 999) // Set to end of day local time
    filters.value.range.end = localEndDate.toISOString() // Convert to UTC ISO string for the API
  } else if (newVal) {
    const localStartDate = new Date(newVal)
    localStartDate.setHours(0, 0, 0, 0) // Set to midnight local time
    filters.value.range.start = localStartDate.toISOString() // Convert to UTC ISO string for the API

    const localEndDate = new Date(newVal)
    localEndDate.setHours(23, 59, 59, 999) // Set to end of day local time
    filters.value.range.end = localEndDate.toISOString() // Convert to UTC ISO string for the API
  } else {
    filters.value.range.start = ''
    filters.value.range.end = ''
  }
})
</script>
