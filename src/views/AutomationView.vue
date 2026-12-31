<template>
  <div>
    <PageHeader
      title="Status & Log Otomatisasi"
      subtitle="Pantau dan kontrol sistem otomatis Anda."
    />

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section v-for="(system, key) in systems" :key="key" class="card min-w-0">
        <div class="mb-2 flex flex-wrap items-center justify-between gap-3">
          <h2 class="card-title">{{ system.title }}</h2>
          <div class="flex items-center gap-4">
            <span :class="['badge', system.status.isActive ? 'badge-green' : 'badge-gray']">
              {{ statusText(system.status) }}
            </span>
            <label v-if="isAdmin" class="inline-flex min-h-[2.5rem] cursor-pointer items-center">
              <input
                type="checkbox"
                role="switch"
                class="peer sr-only"
                :aria-label="system.title"
                :checked="system.status.isActive"
                :disabled="system.status.isActive === undefined || system.isSending"
                @change="toggleStatus(key, $event.target)"
              />
              <span
                class="relative h-6 w-11 rounded-full bg-gray-300 after:absolute after:left-[2px] after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-green-600 peer-checked:after:translate-x-full peer-focus-visible:ring-4 peer-focus-visible:ring-brand-primary/40 peer-disabled:opacity-60 motion-reduce:after:transition-none"
              />
            </label>
          </div>
        </div>
        <p class="mb-4 text-sm text-gray-600">
          Terakhir diperbarui: {{ formatTimestamp(system.status.updatedAt) }}
        </p>

        <AlertBox v-if="system.loadError" class="mb-4" :retry="() => fetchDataForSystem(key)">
          {{ system.loadError }}
        </AlertBox>
        <AlertBox v-if="system.errorMessage" class="mb-4">{{ system.errorMessage }}</AlertBox>

        <h3 class="mb-2 font-semibold text-gray-700">Log</h3>
        <div
          class="h-64 overflow-y-auto rounded-lg border border-gray-200"
          tabindex="0"
          role="region"
          :aria-label="`Log ${system.title}`"
        >
          <div v-if="system.isLoading" class="space-y-3 p-4" aria-busy="true">
            <span class="sr-only">Memuat log...</span>
            <div v-for="row in 5" :key="row" class="skeleton h-4 w-full" />
          </div>
          <p v-else-if="system.logs.length === 0 && !system.loadError" class="empty">
            Tidak ada log yang ditemukan.
          </p>
          <table v-else class="min-w-full">
            <tbody class="divide-y divide-gray-200">
              <tr v-for="log in system.logs" :key="log.id">
                <td class="px-4 py-2 text-sm text-gray-800">{{ log.state }}</td>
                <td class="px-4 py-2 text-right text-sm text-gray-600">
                  {{ formatTimestamp(log.executed_at) }}
                </td>
              </tr>
            </tbody>
          </table>
          <button
            v-if="system.logs.length < system.total"
            type="button"
            class="w-full py-2 text-sm font-semibold text-brand-primary hover:bg-gray-50"
            @click="loadMoreLogs(key)"
          >
            Muat lebih banyak
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive } from 'vue'
import AlertBox from '@/components/ui/AlertBox.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { apiFetch } from '@/lib/api'
import { isAdmin } from '@/lib/session'
import { toast } from '@/lib/toast'

// --- STATE MANAGEMENT ---
const LOGS_STEP = 50
const newSystem = (title) => ({
  title,
  status: {},
  logs: [],
  total: 0,
  limit: LOGS_STEP,
  isLoading: true,
  isSending: false,
  loadError: '',
  errorMessage: '',
})
const systems = reactive({
  irrigation: newSystem('Irigasi'),
  nutrition: newSystem('Nutrisi'),
})

// --- DATA FETCHING ---
const fetchLogs = async (key) => {
  const system = systems[key]
  try {
    const result = await apiFetch(`/automation/${key}/logs?limit=${system.limit}`)
    system.logs = result.logs
    system.total = result.meta.total
  } catch (error) {
    // The backend answers 404 when there are no logs yet
    if (error.status !== 404) throw error
  }
}

const loadMoreLogs = async (key) => {
  const system = systems[key]
  system.errorMessage = ''
  // A longer first page instead of page 2: new logs would shift the pages
  system.limit += LOGS_STEP
  try {
    await fetchLogs(key)
  } catch (error) {
    system.errorMessage = error.message
  }
}

const fetchDataForSystem = async (key) => {
  const system = systems[key]
  system.isLoading = true
  system.loadError = ''
  try {
    system.status = await apiFetch(`/automation/${key}/status`)
    await fetchLogs(key)
  } catch (error) {
    console.error(`Gagal mengambil data untuk ${key}:`, error)
    system.loadError = error.message
  } finally {
    system.isLoading = false
  }
}

// --- STATUS TOGGLE ---
const toggleStatus = async (key, input) => {
  const system = systems[key]
  const newStatus = !system.status.isActive
  system.isSending = true
  system.errorMessage = ''

  try {
    const result = await apiFetch(`/automation/${key}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: newStatus }),
    })
    system.status = { isActive: result.data.is_active, updatedAt: new Date() }
    toast(`${system.title} ${result.data.is_active ? 'diaktifkan' : 'dinonaktifkan'}.`)
  } catch (error) {
    console.error(`Gagal mengubah status untuk ${key}:`, error)
    system.errorMessage = error.message
  } finally {
    // Vue does not patch :checked when the bound value stayed the same, so restore it here
    input.checked = !!system.status.isActive
    system.isSending = false
  }
}

// --- HELPERS ---
const statusText = ({ isActive }) => {
  if (isActive === undefined) return 'Tidak Diketahui'
  return isActive ? 'Aktif' : 'Tidak Aktif'
}

const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'N/A'
  const date = new Date(timestamp)
  return date.toLocaleString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// --- LIFECYCLE ---
onMounted(() => {
  fetchDataForSystem('irrigation')
  fetchDataForSystem('nutrition')
})
</script>
