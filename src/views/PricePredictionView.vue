<template>
  <div>
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Prediksi Harga Komoditas</h1>
        <p class="text-gray-500">
          Analisis prediksi harga berdasarkan komoditas dan tanggal yang dipilih.
        </p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <div class="bg-white p-4 rounded-xl shadow-md mb-8">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
        <div>
          <label for="commodity-filter" class="block text-sm font-medium text-gray-700 mb-1"
            >Pilih Komoditas</label
          >
          <select
            id="commodity-filter"
            v-model="selectedCommodity"
            class="w-full p-2 border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
          >
            <option value="" disabled>-- Pilih salah satu komoditas --</option>
            <option v-for="commodity in commodities" :key="commodity" :value="commodity">
              {{ commodity }}
            </option>
          </select>
        </div>
        <div>
          <label for="date-filter" class="block text-sm font-medium text-gray-700 mb-1"
            >Pilih Tanggal Prediksi</label
          >
          <flat-pickr
            id="date-filter"
            v-model="selectedDate"
            :config="flatpickrConfig"
            placeholder="Pilih tanggal"
            class="w-full p-2 bg-white border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
          ></flat-pickr>
        </div>
      </div>
    </div>

    <div v-if="isLoading" class="text-center py-10 text-gray-500">Memuat daftar komoditas...</div>
    <div
      v-else-if="errorMessage"
      class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
      role="alert"
    >
      <span class="block sm:inline">{{ errorMessage }}</span>
    </div>

    <div class="bg-white p-6 rounded-xl shadow-md">
      <div v-if="grafanaSrc" class="w-full aspect-video">
        <h2 class="text-xl font-bold text-gray-800 mb-4">Grafik Harga dan Prediksi</h2>
        <iframe :src="grafanaSrc" width="100%" height="100%" frameborder="0"></iframe>
      </div>
      <div v-else class="text-center py-20 text-gray-500">
        <p>Silakan pilih komoditas dan tanggal untuk menampilkan grafik.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import flatPickr from 'vue-flatpickr-component'
import 'flatpickr/dist/flatpickr.css'

const commodities = ref([])
const selectedCommodity = ref('')

const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const selectedDate = ref(formatDate(new Date()))

const isLoading = ref(true)
const errorMessage = ref('')

// **MODIFIKASI**: Tambahkan maxDate ke konfigurasi flatpickr
const flatpickrConfig = ref({
  mode: 'single',
  dateFormat: 'Y-m-d',
  maxDate: 'today', // Ini akan mencegah pemilihan tanggal setelah hari ini
})

const currentTime = ref('')
const currentDate = ref('')
let timeInterval

const grafanaSrc = computed(() => {
  if (!selectedCommodity.value || !selectedDate.value) {
    return null
  }

  const varTanggal = selectedDate.value
  const baseDate = new Date(varTanggal)

  const startDate = new Date(baseDate)
  startDate.setDate(baseDate.getDate() - 45)
  const fromTimestamp = startDate.getTime()

  const endDate = new Date(baseDate)
  endDate.setDate(baseDate.getDate() + 45)
  const toTimestamp = endDate.getTime()

  const baseUrl = import.meta.env.VITE_GRAFANA_URL
  const params = new URLSearchParams({
    orgId: 1,
    from: fromTimestamp,
    to: toTimestamp,
    timezone: 'browser',
    'var-nama_komoditas': selectedCommodity.value,
    'var-limit': 60,
    'var-tanggal': varTanggal,
    refresh: '1d',
    panelId: 3,
    theme: 'light',
    __feature: 'dashboardSceneSolo',
  })

  return `${baseUrl}?${params.toString()}`
})

const fetchCommodities = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const response = await fetch(import.meta.env.VITE_FORECAST_COMMODITIES_URL)
    if (!response.ok) {
      throw new Error(`Gagal mengambil data: ${response.statusText}`)
    }
    const data = await response.json()

    const excludedCommodities = ['Cabe Rawit Merah', 'Bawang Putih Sinco/Honan']
    const filteredData = data.filter((commodity) => !excludedCommodities.includes(commodity))

    commodities.value = filteredData
    if (filteredData.length > 0) {
      selectedCommodity.value = filteredData[0]
    }
  } catch (error) {
    errorMessage.value = `Tidak dapat memuat daftar komoditas: ${error.message}`
  } finally {
    isLoading.value = false
  }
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

onMounted(() => {
  fetchCommodities()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>

