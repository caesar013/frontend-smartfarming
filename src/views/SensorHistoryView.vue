<template>
  <div>
    <PageHeader title="Data Riwayat Sensor" subtitle="Analisis data historis dari sensor Anda" />

    <div class="mb-6 flex flex-wrap items-end gap-4">
      <SegmentedControl
        v-model="filters.range.time_range"
        :options="TIME_RANGES"
        label="Rentang waktu data"
      />
      <div class="w-full sm:w-72">
        <label for="date-range" class="label">Rentang Tanggal</label>
        <flat-pickr
          id="date-range"
          v-model="dateRange"
          :config="flatpickrConfig"
          class="input"
          placeholder="Masukkan rentang tanggal"
        />
      </div>
    </div>

    <AlertBox v-if="rangeError">{{ rangeError }}</AlertBox>
    <div v-else-if="isLoading" class="space-y-6" role="status" aria-label="Memuat data grafik">
      <div v-for="card in CHARTS" :key="card.sensor" class="card">
        <div class="skeleton h-[300px]" />
      </div>
    </div>
    <AlertBox v-else-if="errorMessage" :retry="fetchData">{{ errorMessage }}</AlertBox>
    <p v-else-if="!hasData" class="empty">
      Tidak ada data yang tersedia untuk periode yang dipilih.
    </p>

    <div v-else class="space-y-6">
      <section v-for="chart in charts" :key="chart.sensor" class="card">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 class="card-title">{{ chart.title }}</h2>
          <SegmentedControl
            v-model="activeMetric[chart.sensor]"
            :options="chart.metrics"
            :label="`Metrik ${chart.title}`"
          />
        </div>
        <div v-if="chart.hasData" class="relative h-[300px]">
          <Line
            :data="chart.data"
            :options="chart.options"
            :aria-label="`Grafik ${chart.data.datasets[0].label} ${chart.title}`"
          />
        </div>
        <p v-else class="empty">Tidak ada data {{ chart.title }} untuk periode yang dipilih.</p>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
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
import AlertBox from '@/components/ui/AlertBox.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import { apiFetch } from '@/lib/api'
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

const MAX_RANGE_DAYS = { HOURLY: 31, DAILY: 366 } // same limits as the backend

const TIME_RANGES = [
  { value: 'HOURLY', label: 'Per Jam' },
  { value: 'DAILY', label: 'Harian' },
]
const DHT_METRICS = [
  { value: 'viciTemperature', label: 'Suhu', unit: '°C' },
  { value: 'viciHumidity', label: 'Kelembapan', unit: '%' },
  { value: 'viciLuminosity', label: 'Pencahayaan', unit: 'Lux' },
]
const SOIL_METRICS = [
  { value: 'soilTemperature', label: 'Suhu', unit: '°C' },
  { value: 'soilHumidity', label: 'Kelembapan', unit: '%' },
  { value: 'soilPh', label: 'pH', unit: '' },
  { value: 'soilConductivity', label: 'EC', unit: 'ppm' },
  { value: 'soilNitrogen', label: 'Nitrogen', unit: 'mg/kg' },
  { value: 'soilPhosphorus', label: 'Fosfor', unit: 'mg/kg' },
  { value: 'soilPotassium', label: 'Kalium', unit: 'mg/kg' },
]
const CHARTS = [
  { sensor: 'dht', title: 'Sensor DHT', metrics: DHT_METRICS },
  { sensor: 'npk1', title: 'Sensor NPK 1', metrics: SOIL_METRICS },
  { sensor: 'npk2', title: 'Sensor NPK 2', metrics: SOIL_METRICS },
]

// --- Component State ---
const isLoading = ref(true)
const errorMessage = ref('')
const sensorData = ref({ dht: [], npk1: [], npk2: [] })
const activeMetric = ref({
  dht: 'viciTemperature',
  npk1: 'soilTemperature',
  npk2: 'soilTemperature',
})

const filters = ref({
  sensor: ['dht', 'npk1', 'npk2'],
  metric: [],
  range: { start: '', end: '', time_range: 'DAILY' },
})

const dateRange = ref('')

const flatpickrConfig = {
  mode: 'range',
  dateFormat: 'Y-m-d',
}

const rangeError = computed(() => {
  const { start, end, time_range } = filters.value.range
  const maxDays = MAX_RANGE_DAYS[time_range]
  return start && end && (new Date(end) - new Date(start)) / 86400000 >= maxDays
    ? `Rentang tanggal terlalu panjang, maksimal ${maxDays} hari.`
    : ''
})

const clearData = () => {
  sensorData.value = { dht: [], npk1: [], npk2: [] }
}

const fetchData = async () => {
  errorMessage.value = ''

  if (rangeError.value) {
    clearData()
    return
  }

  isLoading.value = true

  const params = new URLSearchParams()
  filters.value.sensor.forEach((s) => params.append('sensor[]', s))
  if (filters.value.range.start) params.append('range[start]', filters.value.range.start)
  if (filters.value.range.end) params.append('range[end]', filters.value.range.end)
  if (filters.value.range.time_range)
    params.append('range[time_range]', filters.value.range.time_range)

  try {
    const apiUrl = `/sensor-readings/search?${params.toString()}`
    const result = await apiFetch(apiUrl)

    sensorData.value = {
      dht: result.data?.dht || [],
      npk1: result.data?.npk1 || [],
      npk2: result.data?.npk2 || [],
    }
  } catch (error) {
    clearData() // otherwise the old chart stays under the new filter
    errorMessage.value = error.message
    console.error('Gagal mengambil riwayat sensor:', error)
  } finally {
    isLoading.value = false
  }
}

// --- Charting Logic (Computed Properties) ---
const hasData = computed(() => Object.values(sensorData.value).some((data) => data.length > 0))

const createChartData = (data, metric) => {
  const labels = data.map((item) => {
    if (filters.value.range.time_range === 'HOURLY') {
      const date = new Date(item.date)
      date.setHours(item.hour)
      return date.toLocaleTimeString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    } else {
      const date = new Date(item.date)
      return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
    }
  })
  const dataPoints = data.map((item) => item[metric.value])
  return {
    labels,
    datasets: [
      {
        label: metric.unit ? `${metric.label} (${metric.unit})` : metric.label,
        data: dataPoints,
        borderColor: '#16423C',
        backgroundColor: 'rgba(22, 66, 60, 0.1)',
        fill: true,
        cubicInterpolationMode: 'monotone',
      },
    ],
  }
}

const createChartOptions = (unit) => ({
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    x: { ticks: { autoSkip: true, maxRotation: 0 } },
    y: { beginAtZero: false, title: { display: Boolean(unit), text: unit } },
  },
  plugins: { legend: { display: false } },
})

const charts = computed(() =>
  CHARTS.map((chart) => {
    const key = activeMetric.value[chart.sensor]
    const metric = chart.metrics.find((m) => m.value === key)
    const data = sensorData.value[chart.sensor]
    return {
      ...chart,
      hasData: data.some((item) => item[key] != null),
      data: createChartData(data, metric),
      options: createChartOptions(metric.unit),
    }
  }),
)

// --- Lifecycle dan Watchers ---
onMounted(fetchData)

watch(() => filters.value.range, fetchData, { deep: true })

watch(dateRange, (newVal) => {
  if (newVal && newVal.includes(' to ')) {
    const [start, end] = newVal.split(' to ')
    filters.value.range.start = start
    filters.value.range.end = end
  } else if (newVal) {
    filters.value.range.start = newVal
    filters.value.range.end = newVal
  } else {
    filters.value.range.start = ''
    filters.value.range.end = ''
  }
})
</script>
