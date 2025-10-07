<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Rekomendasi Perawatan</h1>
        <p class="text-gray-500">Lihat rekomendasi perawatan otomatis berdasarkan data sensor.</p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <!-- Loading / Error States -->
    <div v-if="isLoading" class="text-center py-20 text-gray-500">
      <svg
        class="animate-spin h-8 w-8 text-gray-400 mx-auto mb-3"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        ></circle>
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
      Memuat rekomendasi...
    </div>
    <div
      v-else-if="errorMessage"
      class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg"
      role="alert"
    >
      <p class="font-bold">Gagal Memuat Data</p>
      <p>{{ errorMessage }}</p>
    </div>
    <div
      v-else-if="Object.keys(groupedRecommendations).length === 0"
      class="text-center py-20 text-gray-500"
    >
      Tidak ada rekomendasi yang tersedia untuk 7 hari terakhir.
    </div>

    <!-- Recommendations List -->
    <div v-else class="space-y-6">
      <div
        v-for="(recommendations, date) in groupedRecommendations"
        :key="date"
        class="bg-white p-6 rounded-xl shadow-md"
      >
        <h2 class="text-xl font-bold text-gray-800 border-b pb-2 mb-4">{{ formatDate(date) }}</h2>
        <ul class="space-y-4">
          <li
            v-for="(rec, index) in recommendations"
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

// --- STATE MANAGEMENT ---
const recommendations = ref([])
const isLoading = ref(true)
const errorMessage = ref('')

// Clock state
const currentTime = ref('')
const currentDate = ref('')
let timeInterval

// --- API FETCHING ---
const fetchRecommendations = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    // This is an external API, so we don't use the apiFetch helper with auth tokens
    const response = await fetch(`${import.meta.env.VITE_RECOMMENDATION_API_URL}`, {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error('Gagal terhubung ke layanan rekomendasi.')
    }
    const data = await response.json()
    // Sort data by date and time to ensure correct order
    data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    recommendations.value = data
  } catch (error) {
    errorMessage.value = error.message
    console.error('Gagal mengambil rekomendasi:', error)
  } finally {
    isLoading.value = false
  }
}

// --- COMPUTED PROPERTIES ---
const groupedRecommendations = computed(() => {
  // **MODIFIED**: Filter recommendations for the last 7 days
  const today = new Date();
  today.setHours(23, 59, 59, 999); // Set to the end of today for accurate comparison

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0); // Set to the beginning of the day, 7 days ago

  const filteredRecs = recommendations.value.filter(rec => {
    // The API provides date as 'YYYY-MM-DD'. To avoid timezone issues, we can parse it manually.
    const parts = rec.Tanggal.split('-');
    const recDate = new Date(parts[0], parts[1] - 1, parts[2]);
    return recDate >= sevenDaysAgo && recDate <= today;
  });

  return filteredRecs.reduce((acc, rec) => {
    const date = rec.Tanggal
    if (!acc[date]) {
      acc[date] = []
    }
    acc[date].push(rec)
    return acc
  }, {})
})

// --- HELPERS ---
const formatDate = (dateString) => {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
  const parts = dateString.split('-');
  // new Date(year, monthIndex, day) - This correctly creates a date in the local timezone
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('id-ID', options)
}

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

// --- LIFECYCLE ---
onMounted(() => {
  fetchRecommendations()
  updateDateTime()
  timeInterval = setInterval(updateDateTime, 1000)
})

onUnmounted(() => {
  clearInterval(timeInterval)
})
</script>
