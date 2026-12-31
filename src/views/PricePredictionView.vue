<template>
  <div>
    <PageHeader
      title="Prediksi Harga Komoditas"
      subtitle="Analisis prediksi harga berdasarkan komoditas dan tanggal yang dipilih."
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
      <div class="w-full sm:w-72">
        <label for="date-filter" class="label">Pilih Tanggal Prediksi</label>
        <flat-pickr
          id="date-filter"
          v-model="selectedDate"
          :config="flatpickrConfig"
          placeholder="Pilih tanggal"
          class="input"
        />
      </div>
    </div>

    <p v-if="isLoading" class="empty" role="status">Memuat daftar komoditas...</p>
    <AlertBox v-else-if="errorMessage" :retry="fetchCommodities">{{ errorMessage }}</AlertBox>

    <section v-else-if="grafanaSrc" class="card">
      <h2 class="card-title mb-4">Grafik Harga dan Prediksi</h2>
      <iframe
        :src="grafanaSrc"
        title="Grafik Harga dan Prediksi"
        class="h-80 w-full rounded-lg bg-gray-100 sm:aspect-video sm:h-auto"
        loading="lazy"
        frameborder="0"
      />
    </section>
    <p v-else class="empty">Silakan pilih komoditas dan tanggal untuk menampilkan grafik.</p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import flatPickr from 'vue-flatpickr-component'
import 'flatpickr/dist/flatpickr.css'
import AlertBox from '@/components/ui/AlertBox.vue'
import PageHeader from '@/components/ui/PageHeader.vue'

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
  // The native phone picker is a second input without the id, so the label would miss it
  disableMobile: true,
})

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

onMounted(fetchCommodities)
</script>
