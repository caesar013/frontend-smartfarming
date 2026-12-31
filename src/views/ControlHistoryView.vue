<template>
  <div>
    <PageHeader
      title="Riwayat Kontrol Aktuator"
      subtitle="Pantau dan saring log kontrol aktuator"
    />

    <AlertBox v-if="actuatorError" class="mb-4" :retry="fetchActuators">
      {{ actuatorError }}
    </AlertBox>

    <div class="card mb-6">
      <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div class="min-w-0">
          <label for="actuator-filter" class="label">Aktuator</label>
          <select id="actuator-filter" v-model="filters.actuatorId" class="input">
            <option value="">Semua Aktuator</option>
            <option v-for="actuator in actuators" :key="actuator.id" :value="actuator.id">
              {{ actuator.name }}
            </option>
          </select>
        </div>

        <div class="min-w-0">
          <label for="date-filter" class="label">Tanggal</label>
          <flat-pickr
            id="date-filter"
            v-model="dateRange"
            :config="flatpickrConfig"
            placeholder="Pilih rentang tanggal"
            class="input"
          />
        </div>

        <div class="min-w-0">
          <label for="status-filter" class="label">Status</label>
          <select id="status-filter" v-model="filters.status" class="input">
            <option value="">Semua Status</option>
            <option value="ON">ON</option>
            <option value="OFF">OFF</option>
          </select>
        </div>
      </div>
      <div v-if="hasFilter" class="mt-4 flex justify-end">
        <button type="button" class="btn btn-secondary" @click="resetFilters">Hapus filter</button>
      </div>
    </div>

    <DataTable
      :columns="['Waktu', 'Nama Aktuator', 'Aksi', 'Pemicu']"
      :loading="isLoading"
      :error="errorMessage"
      :empty="logs.length === 0"
      :empty-text="
        hasFilter ? 'Tidak ada log yang cocok dengan filter.' : 'Tidak ada log yang ditemukan.'
      "
      :retry="fetchLogs"
    >
      <tr v-for="log in logs" :key="log.id">
        <td data-label="Waktu" class="md:whitespace-nowrap">
          {{ formatTimestamp(log.createdAt) }}
        </td>
        <td data-label="Nama Aktuator">{{ log.actuator?.name ?? 'N/A' }}</td>
        <td data-label="Aksi">
          <span :class="['badge', log.action === 'ON' ? 'badge-green' : 'badge-gray']">
            {{ log.action }}
          </span>
        </td>
        <td data-label="Pemicu">{{ log.triggeredBy ?? 'Sistem' }}</td>
      </tr>
    </DataTable>

    <PaginationBar
      v-if="pagination.total > 0 && !errorMessage"
      :page="pagination.currentPage"
      :last-page="pagination.lastPage"
      @change="changePage"
    >
      Menampilkan {{ pagination.from }} hingga {{ pagination.to }} dari {{ pagination.total }} hasil
    </PaginationBar>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import flatPickr from 'vue-flatpickr-component'
import AlertBox from '@/components/ui/AlertBox.vue'
import DataTable from '@/components/ui/DataTable.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import { apiFetch } from '@/lib/api'
import 'flatpickr/dist/flatpickr.css'

const logs = ref([])
const actuators = ref([])
const isLoading = ref(true)
const errorMessage = ref('')
const dateRange = ref('')
const actuatorError = ref('')

const filters = ref({
  actuatorId: '',
  status: '',
  startDate: '',
  endDate: '',
})

// --- BARU --- Konfigurasi untuk flatpickr
const flatpickrConfig = ref({
  mode: 'range', // Mengaktifkan mode rentang tanggal
  dateFormat: 'Y-m-d', // Format tanggal yang dikirim ke server
  maxDate: new Date(), // Mencegah pemilihan tanggal di masa depan
})

const pagination = ref({
  currentPage: 1,
  limit: 10,
  total: 0,
  lastPage: 1,
  from: 0,
  to: 0,
})

const fetchActuators = async () => {
  actuatorError.value = ''
  try {
    const result = await apiFetch('/actuators')
    actuators.value = result.data
  } catch (error) {
    console.error('Gagal mengambil data aktuator:', error)
    actuatorError.value = error.message
  }
}

const fetchLogs = async () => {
  isLoading.value = true
  errorMessage.value = ''
  const params = new URLSearchParams({
    page: pagination.value.currentPage,
    limit: pagination.value.limit,
    sort_field: 'createdAt',
    sort_direction: 'desc',
  })

  if (filters.value.actuatorId) params.append('actuatorId', filters.value.actuatorId)
  if (filters.value.status) params.append('status', filters.value.status)
  if (filters.value.startDate) params.append('startDate', filters.value.startDate)
  if (filters.value.endDate) params.append('endDate', filters.value.endDate)

  try {
    const result = await apiFetch(`/actuator-control-logs?${params.toString()}`)

    if (Array.isArray(result.data) && result.total !== undefined) {
      logs.value = result.data
      pagination.value.total = result.total
      pagination.value.lastPage = result.lastPage
      pagination.value.currentPage = result.page

      const from = (result.page - 1) * result.perPage + 1
      const to = Math.min(result.page * result.perPage, result.total)
      pagination.value.from = from
      pagination.value.to = to
    } else {
      throw new Error('Menerima format data yang tidak terduga dari server.')
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

const hasFilter = computed(() =>
  Boolean(filters.value.actuatorId || filters.value.status || dateRange.value),
)

const resetFilters = () => {
  dateRange.value = ''
  filters.value = { actuatorId: '', status: '', startDate: '', endDate: '' }
}

const changePage = (page) => {
  if (page > 0 && page <= pagination.value.lastPage) {
    pagination.value.currentPage = page
    fetchLogs()
  }
}

const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'N/A'
  const date = new Date(timestamp)
  return date
    .toLocaleString('id-ID', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
    .replace(',', '')
}

watch(
  filters,
  () => {
    pagination.value.currentPage = 1
    fetchLogs()
  },
  { deep: true },
)

watch(dateRange, (newVal) => {
  // flatpickr menghasilkan string seperti "2025-10-01 to 2025-10-14"
  if (newVal && newVal.includes(' to ')) {
    const [start, end] = newVal.split(' to ')
    filters.value.startDate = start
    filters.value.endDate = end
  } else if (!newVal) {
    // Menangani saat input tanggal dibersihkan
    filters.value.startDate = ''
    filters.value.endDate = ''
  }
})

onMounted(() => {
  fetchLogs()
  fetchActuators()
})
</script>
