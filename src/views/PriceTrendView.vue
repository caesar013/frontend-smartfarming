<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Tren Harga Komoditas</h1>
        <p class="text-gray-500">Analisis tren harga historis untuk berbagai komoditas pasar.</p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="bg-white p-4 rounded-xl shadow-md mb-8">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
        <div class="md:col-span-1">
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
      </div>
    </div>

    <!-- Status Tampilan -->
    <div v-if="isLoading" class="text-center py-10 text-gray-500">Memuat daftar komoditas...</div>
    <div
      v-else-if="errorMessage"
      class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4"
      role="alert"
    >
      <span class="block sm:inline">{{ errorMessage }}</span>
    </div>

    <!-- Tampilan Grafik Grafana -->
    <div v-else-if="selectedCommodity" class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Grafik 1 (Panel 8) -->
        <div class="bg-white p-4 rounded-xl shadow-md">
          <h3 class="font-semibold text-gray-800 mb-2">
            Harga rata-rata di Jawa Timur dalam 30 Hari Terakhir
          </h3>
          <iframe :src="grafanaSrc1" width="100%" height="400" frameborder="0"></iframe>
        </div>
        <!-- Grafik 2 (Panel 9) -->
        <div class="bg-white p-4 rounded-xl shadow-md">
          <h3 class="font-semibold text-gray-800 mb-2">
            Harga rata-rata bulanan dalam 12 bulan terakhir
          </h3>
          <iframe :src="grafanaSrc2" width="100%" height="400" frameborder="0"></iframe>
        </div>
        <!-- Grafik 3 (Panel 7) -->
        <div class="bg-white p-4 rounded-xl shadow-md">
          <h3 class="font-semibold text-gray-800 mb-2">Rata-rata harga tahunan di Jawa Timur</h3>
          <iframe :src="grafanaSrc3" width="100%" height="400" frameborder="0"></iframe>
        </div>
        <!-- Grafik 4 (Panel 5) -->
        <div class="bg-white p-4 rounded-xl shadow-md">
          <h3 class="font-semibold text-gray-800 mb-2">Harga Rata-rata Bulanan</h3>
          <p class="text-sm text-gray-500 mb-2">
            Perbandingan harga pada setiap bulan {{ currentMonthName }}.
          </p>
          <iframe :src="grafanaSrc4" width="100%" height="400" frameborder="0"></iframe>
        </div>
      </div>
      <!-- Grafik 5 (Panel 4) Fullscreen -->
      <div class="bg-white p-4 rounded-xl shadow-md">
        <h3 class="font-semibold text-gray-800 mb-2">Harga tiap Kabupaten/Kota di Jawa Timur</h3>
        <iframe :src="grafanaSrc5" width="100%" height="400" frameborder="0"></iframe>
      </div>
    </div>

    <div v-else class="text-center py-20 text-gray-500">
      <p>Silakan pilih komoditas untuk menampilkan grafik.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const commodities = ref([])
const selectedCommodity = ref('')
const isLoading = ref(true)
const errorMessage = ref('')
const currentTime = ref('')
const currentDate = ref('')
const currentMonthName = ref('')
let timeInterval

// --- Fungsi Bantuan untuk URL Grafana ---
const createGrafanaSrc = (panelId) => {
  return computed(() => {
    if (!selectedCommodity.value) {
      return null
    }
    // Pastikan Anda memiliki variabel VITE_GRAFANA_TREND_URL di file .env Anda
    const baseUrl =
      import.meta.env.VITE_GRAFANA_TREND_URL ||
      'http://localhost:3010/d-solo/eersin3z4iscgd/tren-harga'
    const params = new URLSearchParams({
      orgId: 1,
      timezone: 'browser',
      'var-komoditas': selectedCommodity.value,
      theme: 'light',
      panelId: panelId,
      __feature: 'dashboardSceneSolo',
    })
    return `${baseUrl}?${params.toString()}`
  })
}

// Membuat sumber URL terpisah untuk setiap panel
const grafanaSrc1 = createGrafanaSrc(8)
const grafanaSrc2 = createGrafanaSrc(9)
const grafanaSrc3 = createGrafanaSrc(7)
const grafanaSrc4 = createGrafanaSrc(5)
const grafanaSrc5 = createGrafanaSrc(4)

// --- Pengambilan Data ---
const fetchCommodities = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    // Ganti URL ini dengan variabel environment Anda untuk daftar komoditas
    const commoditiesUrl = import.meta.env.VITE_FORECAST_TREND_COMMODITIES_URL // Pastikan Anda menambahkan variabel ini di .env
    if (!commoditiesUrl) {
      throw new Error('URL untuk daftar komoditas belum diatur.')
    }
    const response = await fetch(commoditiesUrl)
    if (!response.ok) {
      throw new Error(`Gagal mengambil data: ${response.statusText}`)
    }
    const data = await response.json()
    commodities.value = data
    if (data.length > 0) {
      selectedCommodity.value = data[0] // Set default ke komoditas pertama
    }
  } catch (error) {
    errorMessage.value = `Tidak dapat memuat daftar komoditas: ${error.message}`
  } finally {
    isLoading.value = false
  }
}

// --- Jam ---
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
  currentMonthName.value = now.toLocaleDateString('id-ID', { month: 'long' })
}

// --- Siklus Hidup Komponen ---
onMounted(() => {
  fetchCommodities()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>
