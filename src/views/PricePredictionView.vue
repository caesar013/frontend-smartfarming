<template>
  <div>
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Prediksi Harga Komoditas</h1>
        <p class="text-gray-500">Analisis prediksi harga berdasarkan komoditas dan rentang tanggal.</p>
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
            >Pilih Rentang Tanggal</label
          >
          <flat-pickr
            id="date-filter"
            v-model="dateRange"
            :config="flatpickrConfig"
            placeholder="Pilih rentang tanggal"
            class="w-full p-2 bg-white border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary"
          ></flat-pickr>
        </div>
      </div>
    </div>

    <div v-if="isLoading" class="text-center py-10 text-gray-500">Memuat daftar komoditas...</div>
    <div v-else-if="errorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
      <span class="block sm:inline">{{ errorMessage }}</span>
    </div>

    <div class="bg-white p-6 rounded-xl shadow-md">
        <div v-if="grafanaSrc" class="w-full aspect-video">
            <iframe :src="grafanaSrc" width="100%" height="100%" frameborder="0"></iframe>
        </div>
        <div v-else class="text-center py-20 text-gray-500">
            <p>Silakan pilih komoditas dan rentang tanggal untuk menampilkan grafik prediksi.</p>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import flatPickr from 'vue-flatpickr-component';
import 'flatpickr/dist/flatpickr.css';

// --- STATE MANAGEMENT ---
const commodities = ref([]);
const selectedCommodity = ref('');

// --- **PERUBAHAN** ---
// Fungsi helper untuk format tanggal
const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Hitung tanggal mulai (-15 hari) dan tanggal selesai (+15 hari)
const today = new Date();
const startDate = new Date();
startDate.setDate(today.getDate() - 15);
const endDate = new Date();
endDate.setDate(today.getDate() + 15);

// Set nilai default untuk dateRange
const dateRange = ref(`${formatDate(startDate)} to ${formatDate(endDate)}`);
// --- **AKHIR PERUBAHAN** ---


const isLoading = ref(true);
const errorMessage = ref('');

const flatpickrConfig = ref({
  mode: 'range',
  dateFormat: 'Y-m-d',
});

// Clock state
const currentTime = ref('');
const currentDate = ref('');
let timeInterval;

// --- COMPUTED PROPERTIES ---
const grafanaSrc = computed(() => {
  if (!selectedCommodity.value || !dateRange.value || !dateRange.value.includes(' to ')) {
    return null;
  }

  const [startDateStr, endDateStr] = dateRange.value.split(' to ');
  const fromTimestamp = new Date(startDateStr).getTime();
  const toTimestamp = new Date(endDateStr).getTime();

  const varTanggal = startDateStr;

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
    '__feature.dashboardSceneSolo': ''
  });

  return `${baseUrl}?${params.toString()}`
});


// --- DATA FETCHING ---
const fetchCommodities = async () => {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    const response = await fetch(import.meta.env.VITE_FORECAST_COMMODITIES_URL);
    if (!response.ok) {
      throw new Error(`Gagal mengambil data: ${response.statusText}`);
    }
    const data = await response.json();
    commodities.value = data;
    // Set komoditas pertama sebagai default setelah data dimuat
    if (data.length > 0) {
      selectedCommodity.value = data[0];
    }
  } catch (error) {
    errorMessage.value = `Tidak dapat memuat daftar komoditas: ${error.message}`;
  } finally {
    isLoading.value = false;
  }
};

// --- CLOCK ---
const updateDateTime = () => {
  const now = new Date();
  currentTime.value =
    now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) +
    ' WIB';
  currentDate.value = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

// --- LIFECYCLE HOOKS ---
onMounted(() => {
  fetchCommodities();
  updateDateTime();
  timeInterval = setInterval(updateDateTime, 1000);
});

onUnmounted(() => {
  clearInterval(timeInterval);
});
</script>
