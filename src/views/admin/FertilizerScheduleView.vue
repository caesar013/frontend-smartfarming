<template>
  <div>
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-800">Manajemen Jadwal Pemupukan</h1>
        <p class="text-gray-500">Atur jadwal pemupukan untuk setiap tanaman dan tahap pertumbuhannya.</p>
      </div>
      <div class="text-right">
        <p class="text-xl font-semibold text-gray-800">{{ currentTime }}</p>
        <p class="text-gray-500">{{ currentDate }}</p>
      </div>
    </div>

    <!-- Filter Tanaman -->
    <div class="mb-6">
      <label for="plant-filter" class="block text-sm font-medium text-gray-700 mb-1">Pilih Tanaman untuk Dikelola</label>
      <select id="plant-filter" v-model="selectedPlantId" class="w-full md:w-1/3 p-2 border border-gray-300 rounded-lg focus:ring-brand-primary focus:border-brand-primary">
        <option :value="null" disabled>-- Silakan pilih tanaman --</option>
        <option v-for="plant in plants" :key="plant.id" :value="plant.id">{{ plant.name }}</option>
      </select>
    </div>

    <!-- State Tampilan -->
    <div v-if="isLoading" class="text-center py-20 text-gray-500">Memuat jadwal...</div>
    <div v-else-if="!selectedPlantId" class="text-center py-20 text-gray-500">Silakan pilih tanaman untuk melihat jadwal pemupukannya.</div>

    <!-- Form Jadwal -->
    <div v-else class="space-y-8">
       <div v-if="formMessage" :class="['px-4 py-3 rounded-lg relative', formMessageType === 'success' ? 'bg-green-100 border border-green-400 text-green-700' : 'bg-red-100 border border-red-400 text-red-700']" role="alert">
        <span class="block sm:inline">{{ formMessage }}</span>
      </div>
      <div v-for="stage in growthStages" :key="stage.id" class="bg-white p-6 rounded-xl shadow-md">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-2xl font-bold text-gray-800">{{ stage.name }}</h2>
          <button @click="openAddModal(stage.id)" class="px-4 py-2 text-sm font-semibold text-white bg-brand-primary rounded-lg hover:bg-opacity-90">
            Tambah Jadwal
          </button>
        </div>

        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Hari Aplikasi</th>
              <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Pupuk</th>
              <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Jumlah</th>
              <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-if="getSchedulesForStage(stage.id).length === 0">
                <td colspan="4" class="text-center py-4 text-gray-500">Belum ada jadwal untuk tahap ini.</td>
            </tr>
            <tr v-for="schedule in getSchedulesForStage(stage.id)" :key="schedule.id">
              <td class="px-4 py-3">Hari ke-{{ schedule.dayOfApplication }}</td>
              <td class="px-4 py-3">{{ getFertilizerNameById(schedule.fertilizerId) }}</td>
              <td class="px-4 py-3">{{ schedule.amount }} {{ schedule.unit }}</td>
              <td class="px-4 py-3">
                <a href="#" @click.prevent="openEditModal(schedule, stage.id)" class="text-indigo-600 hover:text-indigo-900">Ubah</a>
                <a href="#" @click.prevent="openDeleteModal(schedule)" class="ml-4 text-red-600 hover:text-red-900">Hapus</a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Tambah/Ubah Jadwal -->
     <div v-if="isModalOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
            <h2 class="text-2xl font-bold mb-6">{{ modalMode === 'add' ? 'Tambah Jadwal Baru' : 'Ubah Jadwal' }}</h2>
             <div v-if="modalErrorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
                <span class="block sm:inline">{{ modalErrorMessage }}</span>
            </div>
            <form @submit.prevent="saveSchedule">
                <div class="mb-4">
                    <label for="dayOfApplication" class="block text-sm font-medium text-gray-700">Hari Aplikasi *</label>
                    <input type="number" id="dayOfApplication" v-model.number="currentSchedule.dayOfApplication" class="mt-1 block w-full p-2 border border-gray-300 rounded-lg" required>
                </div>
                 <div class="mb-4">
                    <label for="fertilizerId" class="block text-sm font-medium text-gray-700">Pupuk *</label>
                    <select id="fertilizerId" v-model="currentSchedule.fertilizerId" class="mt-1 block w-full p-2 border border-gray-300 rounded-lg" required>
                        <option disabled value="">Pilih pupuk</option>
                        <option v-for="fert in fertilizers" :key="fert.id" :value="fert.id">{{ fert.name }}</option>
                    </select>
                </div>
                 <div class="grid grid-cols-2 gap-4 mb-6">
                    <div>
                        <label for="amount" class="block text-sm font-medium text-gray-700">Jumlah *</label>
                        <input type="number" step="0.01" id="amount" v-model.number="currentSchedule.amount" class="mt-1 block w-full p-2 border border-gray-300 rounded-lg" required>
                    </div>
                    <div>
                        <label for="unit" class="block text-sm font-medium text-gray-700">Satuan *</label>
                        <input type="text" id="unit" v-model="currentSchedule.unit" class="mt-1 block w-full p-2 border border-gray-300 rounded-lg" required>
                    </div>
                </div>
                <div class="flex justify-end space-x-4">
                    <button type="button" @click="closeModal" class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Batal</button>
                    <button type="submit" class="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-opacity-90" :disabled="isSaving">
                        {{ isSaving ? 'Menyimpan...' : 'Simpan' }}
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- Modal Konfirmasi Hapus -->
    <div v-if="isDeleteModalOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
            <h2 class="text-xl font-bold mb-4">Konfirmasi Penghapusan</h2>
            <div v-if="modalErrorMessage" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
                <span class="block sm:inline">{{ modalErrorMessage }}</span>
            </div>
            <p>Apakah Anda yakin ingin menghapus jadwal ini?</p>
            <div class="flex justify-end space-x-4 mt-6">
                <button @click="closeDeleteModal" class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Batal</button>
                <button @click="deleteSchedule" class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700" :disabled="isSaving">
                    {{ isSaving ? 'Menghapus...' : 'Hapus' }}
                </button>
            </div>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

// --- State ---
const plants = ref([]);
const growthStages = ref([]);
const fertilizers = ref([]);
const plantGrowthParameters = ref([]);
const fertilizerSchedules = ref([]);
const isLoading = ref(true);
const isSaving = ref(false);
const selectedPlantId = ref(null);
const errorMessage = ref('');
const formMessage = ref('');
const formMessageType = ref('error');

// Modal State
const isModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const modalMode = ref('add');
const currentSchedule = ref({});
const scheduleToDelete = ref(null);

// Clock state
const currentTime = ref('');
const currentDate = ref('');
let timeInterval;

// --- API Helper ---
const apiFetch = async (endpoint, options = {}) => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Kesalahan autentikasi.");

    const response = await fetch(`${import.meta.env.VITE_API_URL}/api${endpoint}`, {
        ...options,
        headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    if (!response.ok) {
        const errorData = await response.json();
        const error = new Error(errorData.message || `Permintaan API gagal: ${response.statusText}`);
        error.errors = errorData.errors;
        throw error;
    }
    if (response.status === 204) return null;
    return response.json();
};


// --- Data Fetching ---
const fetchInitialData = async () => {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    const [plantsRes, stagesRes, fertilizersRes, paramsRes, schedulesRes] = await Promise.all([
      apiFetch('/plants'),
      apiFetch('/growth-stages'),
      apiFetch('/fertilizers'),
      apiFetch('/plant-growth-parameters'),
      apiFetch('/fertilizer-schedules'),
    ]);

    plants.value = plantsRes.data;
    growthStages.value = stagesRes.data;
    fertilizers.value = fertilizersRes.data;
    plantGrowthParameters.value = paramsRes.data;
    fertilizerSchedules.value = schedulesRes.data;

  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isLoading.value = false;
  }
};

// --- CRUD ---
const saveSchedule = async () => {
    isSaving.value = true;
    formMessage.value = '';

    // Find the corresponding plantGrowthParameterId
    const param = plantGrowthParameters.value.find(p =>
        p.plantId === selectedPlantId.value && p.growthStageId === currentSchedule.value.growthStageId
    );

    if (!param) {
        setFormMessage("Parameter pertumbuhan untuk tanaman dan tahap ini belum diatur. Silakan atur terlebih dahulu.");
        isSaving.value = false;
        return;
    }

    const isEditing = modalMode.value === 'edit';
    const endpoint = isEditing ? `/fertilizer-schedules/${currentSchedule.value.id}` : '/fertilizer-schedules';
    const method = isEditing ? 'PUT' : 'POST';

    const payload = {
        plantGrowthParameterId: param.id,
        fertilizerId: currentSchedule.value.fertilizerId,
        dayOfApplication: currentSchedule.value.dayOfApplication,
        amount: currentSchedule.value.amount,
        unit: currentSchedule.value.unit,
    };

    try {
        await apiFetch(endpoint, { method, body: JSON.stringify(payload) });
        setFormMessage(isEditing ? 'Jadwal berhasil diperbarui.' : 'Jadwal berhasil ditambahkan.', 'success');
        closeModal();
        fetchInitialData(); // Refresh all data
    } catch (error) {
        setFormMessage(error.message);
    } finally {
        isSaving.value = false;
    }
};

const deleteSchedule = async () => {
    if (!scheduleToDelete.value) return;
    isSaving.value = true;
    formMessage.value = '';
    try {
        await apiFetch(`/fertilizer-schedules/${scheduleToDelete.value.id}`, { method: 'DELETE' });
        setFormMessage('Jadwal berhasil dihapus.', 'success');
        closeDeleteModal();
        fetchInitialData(); // Refresh all data
    } catch (error) {
        setFormMessage(error.message);
    } finally {
        isSaving.value = false;
    }
}

// --- Modal Handlers ---
const openAddModal = (stageId) => {
    modalMode.value = 'add';
    currentSchedule.value = {
        growthStageId: stageId, // Store stageId for finding the parameter later
        dayOfApplication: null,
        fertilizerId: '',
        amount: null,
        unit: ''
    };
    isModalOpen.value = true;
};

const openEditModal = (schedule, stageId) => {
    modalMode.value = 'edit';
    currentSchedule.value = { ...schedule, growthStageId: stageId };
    isModalOpen.value = true;
};

const openDeleteModal = (schedule) => {
    scheduleToDelete.value = schedule;
    isDeleteModalOpen.value = true;
};

const closeModal = () => isModalOpen.value = false;
const closeDeleteModal = () => isDeleteModalOpen.value = false;

// --- Helpers ---
const getSchedulesForStage = (stageId) => {
    if (!selectedPlantId.value) return [];
    const paramIds = plantGrowthParameters.value
        .filter(p => p.plantId === selectedPlantId.value && p.growthStageId === stageId)
        .map(p => p.id);

    return fertilizerSchedules.value.filter(s => paramIds.includes(s.plantGrowthParameterId));
};

const getFertilizerNameById = (id) => {
    const fert = fertilizers.value.find(f => f.id === id);
    return fert ? fert.name : 'Tidak Diketahui';
};

const setFormMessage = (message, type = 'error') => {
    formMessage.value = message;
    formMessageType.value = type;
    setTimeout(() => {
        formMessage.value = '';
    }, 5000);
};

// --- Clock ---
const updateDateTime = () => {
  const now = new Date();
  currentTime.value = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB';
  currentDate.value = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};

// --- Lifecycle ---
onMounted(() => {
  fetchInitialData();
  updateDateTime();
  timeInterval = setInterval(updateDateTime, 1000);
});

onUnmounted(() => {
  clearInterval(timeInterval);
});
</script>

