<template>
  <div>
    <PageHeader
      title="Rekomendasi Perawatan"
      subtitle="Lihat rekomendasi perawatan otomatis berdasarkan data sensor."
    />

    <div v-if="isLoading" class="empty" role="status">
      <svg
        aria-hidden="true"
        class="animate-spin h-8 w-8 text-gray-600 mx-auto mb-3"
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
    <AlertBox v-else-if="errorMessage" :retry="fetchRecommendations">
      <p class="font-bold">Gagal Memuat Data</p>
      <p>{{ errorMessage }}</p>
    </AlertBox>
    <p v-else-if="Object.keys(groupedRecommendations).length === 0" class="empty">
      Tidak ada rekomendasi yang tersedia untuk 7 hari terakhir.
    </p>

    <div v-else class="space-y-6">
      <section v-for="(items, date) in groupedRecommendations" :key="date" class="card">
        <h2 class="card-title mb-4 border-b border-gray-200 pb-2">{{ formatDate(date) }}</h2>
        <ul class="space-y-4">
          <li
            v-for="(rec, index) in items"
            :key="index"
            class="flex flex-col gap-1 sm:flex-row sm:gap-4"
          >
            <span class="font-semibold text-gray-800 sm:w-24 sm:flex-shrink-0">{{ rec.Jam }}</span>
            <div class="min-w-0 break-words">
              <p :class="['badge', clusterBadge(rec.Cluster)]">{{ rec.Rekomendasi }}</p>
              <p class="mt-1 text-gray-600">{{ rec['Rekomendasi Perawatan'] }}</p>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import AlertBox from '@/components/ui/AlertBox.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { clusterBadge } from '@/lib/clusters'

// --- STATE MANAGEMENT ---
const recommendations = ref([])
const isLoading = ref(true)
const errorMessage = ref('')

// --- API FETCHING ---
const fetchRecommendations = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const apiUrl = import.meta.env.VITE_RECOMMENDATION_API_URL
    if (!apiUrl) {
      throw new Error('URL API rekomendasi belum diatur.')
    }

    const response = await fetch(apiUrl, {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error('Gagal terhubung ke layanan rekomendasi.')
    }
    const data = await response.json()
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
  const today = new Date()
  today.setHours(23, 59, 59, 999)

  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(today.getDate() - 7)
  sevenDaysAgo.setHours(0, 0, 0, 0)

  const filteredRecs = recommendations.value.filter((rec) => {
    const parts = rec.Tanggal.split('-')
    const recDate = new Date(parts[0], parts[1] - 1, parts[2])
    return recDate >= sevenDaysAgo && recDate <= today
  })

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
  const parts = dateString.split('-')
  const date = new Date(parts[0], parts[1] - 1, parts[2])
  return date.toLocaleDateString('id-ID', options)
}

// --- LIFECYCLE ---
onMounted(fetchRecommendations)
</script>
