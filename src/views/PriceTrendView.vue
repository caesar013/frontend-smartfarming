<template>
  <div>
    <PageHeader
      title="Tren Harga Komoditas"
      subtitle="Analisis tren harga historis untuk berbagai komoditas pasar."
    />

    <div class="mb-6 flex flex-wrap items-end gap-4">
      <div class="w-full sm:w-72">
        <label for="commodity-filter" class="label">Pilih Komoditas</label>
        <select id="commodity-filter" v-model="selectedCommodity" class="input">
          <option value="" disabled>-- Pilih salah satu komoditas --</option>
          <option v-for="commodity in commodities" :key="commodity" :value="commodity">
            {{ commodity }}
          </option>
        </select>
      </div>
    </div>

    <p v-if="isLoading" class="empty" role="status">Memuat daftar komoditas...</p>
    <AlertBox v-else-if="errorMessage" :retry="fetchCommodities">{{ errorMessage }}</AlertBox>

    <div v-else-if="selectedCommodity" class="grid grid-cols-1 gap-6 md:grid-cols-2">
      <section
        v-for="panel in PANELS"
        :key="panel.id"
        :class="['card min-w-0', { 'md:col-span-2': panel.wide }]"
      >
        <h2 class="mb-2 font-semibold text-gray-900">{{ panel.title }}</h2>
        <p v-if="panel.note" class="mb-2 text-sm text-gray-600">{{ panel.note }}</p>
        <iframe
          :src="createGrafanaSrc(panel.id)"
          :title="panel.title"
          class="h-[400px] w-full rounded-lg bg-gray-100"
          loading="lazy"
          frameborder="0"
        />
      </section>
    </div>

    <p v-else class="empty">Silakan pilih komoditas untuk menampilkan grafik.</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AlertBox from '@/components/ui/AlertBox.vue'
import PageHeader from '@/components/ui/PageHeader.vue'

const commodities = ref([])
const selectedCommodity = ref('')
const isLoading = ref(true)
const errorMessage = ref('')
const currentMonthName = new Date().toLocaleDateString('id-ID', { month: 'long' })

const PANELS = [
  { id: 8, title: 'Harga rata-rata di Jawa Timur dalam 30 Hari Terakhir' },
  { id: 9, title: 'Harga rata-rata bulanan dalam 12 bulan terakhir' },
  { id: 7, title: 'Rata-rata harga tahunan di Jawa Timur' },
  {
    id: 5,
    title: 'Harga Rata-rata Bulanan',
    note: `Perbandingan harga pada setiap bulan ${currentMonthName}.`,
  },
  { id: 4, title: 'Harga tiap Kabupaten/Kota di Jawa Timur', wide: true },
]

// --- Fungsi Bantuan untuk URL Grafana ---
const createGrafanaSrc = (panelId) => {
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
}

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

// --- Siklus Hidup Komponen ---
onMounted(fetchCommodities)
</script>
