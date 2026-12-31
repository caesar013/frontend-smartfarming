<template>
  <div>
    <PageHeader
      title="Pemeriksaan Kesehatan Perangkat"
      subtitle="Periksa status sensor dan aktuator secara manual."
    />

    <div v-if="isLoading" class="grid grid-cols-1 gap-6 lg:grid-cols-2" aria-busy="true">
      <span class="sr-only">Memuat perangkat...</span>
      <div v-for="card in 2" :key="card" class="card space-y-4">
        <div v-for="row in 4" :key="row" class="skeleton h-10 w-full" />
      </div>
    </div>
    <AlertBox v-else-if="errorMessage" :retry="fetchDevices">{{ errorMessage }}</AlertBox>

    <div v-else class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section v-for="group in groups" :key="group.type" class="card min-w-0">
        <h2 class="card-title mb-2">{{ group.title }}</h2>
        <p v-if="group.devices.length === 0" class="empty">{{ group.emptyText }}</p>
        <ul v-else class="divide-y divide-gray-200">
          <li v-for="device in group.devices" :key="device.id" class="py-3">
            <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <div class="min-w-0 flex-1 basis-40 break-words">
                <p class="font-semibold text-gray-900">{{ device.name }}</p>
                <p class="text-sm text-gray-600">{{ group.detail(device) }}</p>
              </div>
              <div class="flex items-center gap-3">
                <span :class="['badge', getStatusClass(device.status)]">
                  {{ statusText(device.status) }}
                </span>
                <button
                  type="button"
                  class="btn btn-primary"
                  :disabled="device.status === 'Memeriksa...'"
                  :aria-label="`Periksa ${device.name}`"
                  @click="checkDevice(group.type, device)"
                >
                  Periksa
                </button>
              </div>
            </div>
            <AlertBox v-if="device.errorMessage" class="mt-2">{{ device.errorMessage }}</AlertBox>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import AlertBox from '@/components/ui/AlertBox.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { apiFetch } from '@/lib/api'

// --- STATE MANAGEMENT ---
const sensors = ref([])
const actuators = ref([])
const isLoading = ref(true)
const errorMessage = ref('')

const groups = computed(() => [
  {
    type: 'sensor',
    title: 'Sensor',
    emptyText: 'Belum ada sensor.',
    devices: sensors.value,
    detail: (sensor) => sensor.publicName,
  },
  {
    type: 'actuator',
    title: 'Aktuator',
    emptyText: 'Belum ada aktuator.',
    devices: actuators.value,
    detail: (actuator) => `Pin: ${actuator.relayPin}`,
  },
])

// --- DATA FETCHING ---
const fetchDevices = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const [sensorsResult, actuatorsResult] = await Promise.all([
      apiFetch('/sensors'),
      apiFetch('/actuators'),
    ])

    // Asumsi API mengembalikan { data: [...] }
    sensors.value = sensorsResult.data.map((s) => ({
      ...s,
      status: 'Tidak Diketahui',
      type: 'Sensor',
    }))
    actuators.value = actuatorsResult.data.map((a) => ({
      ...a,
      status: 'Tidak Diketahui',
      type: 'Actuator',
    }))
  } catch (error) {
    errorMessage.value = `Gagal memuat perangkat: ${error.message}`
  } finally {
    isLoading.value = false
  }
}

// --- DEVICE CHECK LOGIC ---
const checkDevice = async (type, device) => {
  device.status = 'Memeriksa...'
  device.errorMessage = ''
  try {
    const result = await apiFetch(`/device-healths`, {
      method: 'POST',
      body: JSON.stringify({
        target: type === 'sensor' ? device.publicName : device.slug,
        type: type,
      }),
    })

    // Respons dari backend sudah berisi status
    // contoh: { "type": "check_response", "target": "npk_1", "status": "online", ... }
    device.status = result.status
  } catch (error) {
    // Saat perangkat tidak menjawab, backend mengirim status 'offline' di body error
    device.status = error.body?.status || 'Error'
    if (!error.body?.status) {
      device.errorMessage = error.message
    }
    console.error(`Gagal memeriksa ${device.type} ${device.name}:`, error.message)
  }
}

// --- HELPERS ---
const statusText = (status) => ({ online: 'Online', offline: 'Offline' })[status] ?? status

const getStatusClass = (status) => {
  switch (status) {
    case 'online':
      return 'badge-green' // Sesuaikan dengan respons backend (lowercase)
    case 'offline':
      return 'badge-red' // Sesuaikan dengan respons backend (lowercase)
    case 'Error':
      return 'badge-red'
    case 'Memeriksa...':
      return 'badge-yellow'
    default:
      return 'badge-gray'
  }
}

// --- LIFECYCLE ---
onMounted(fetchDevices)
</script>
