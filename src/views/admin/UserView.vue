<template>
  <div>
    <PageHeader title="Manajemen Pengguna" subtitle="Lihat, kelola, dan undang pengguna baru.">
      <button type="button" class="btn btn-primary" @click="openInviteModal">
        <AppIcon name="plus" class="h-4 w-4" />
        Undang Pengguna Baru
      </button>
    </PageHeader>

    <DataTable
      :columns="['Pengguna', 'Nama Pengguna', 'Peran', 'Status', 'Aksi']"
      :loading="isLoading"
      :error="errorMessage"
      :empty="users.length === 0"
      empty-text="Tidak ada pengguna lain yang ditemukan."
      :retry="fetchInitialData"
    >
      <tr v-for="user in users" :key="user.id">
        <td data-label="Pengguna">
          <div class="flex min-w-0 items-center gap-3">
            <img
              class="h-10 w-10 flex-shrink-0 rounded-full object-cover"
              :src="user.avatar || defaultAvatar"
              alt=""
            />
            <div class="min-w-0 break-all">
              <div class="font-medium text-gray-900">{{ user.fullname }}</div>
              <div class="text-gray-600">{{ user.email }}</div>
            </div>
          </div>
        </td>
        <td data-label="Nama Pengguna" class="break-all">{{ user.username }}</td>
        <td data-label="Peran">{{ user.role.name }}</td>
        <td data-label="Status">
          <span :class="['badge', user.is_ban ? 'badge-red' : 'badge-green']">
            {{ user.is_ban ? 'Diblokir' : 'Aktif' }}
          </span>
        </td>
        <td>
          <button
            type="button"
            class="btn-row -mx-2.5"
            :aria-label="`Kelola ${user.fullname}`"
            @click="openManageModal(user)"
          >
            Kelola
          </button>
        </td>
      </tr>
    </DataTable>

    <AppModal
      v-if="isModalOpen"
      :title="`Kelola Pengguna: ${currentUser.fullname}`"
      :error="modalErrorMessage"
      @close="closeModal"
    >
      <form @submit.prevent="saveChanges">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="manage-fullname" class="label">Nama Lengkap</label>
            <input id="manage-fullname" v-model="currentUser.fullname" type="text" class="input" />
          </div>
          <div>
            <label for="manage-username" class="label">Nama Pengguna</label>
            <input id="manage-username" v-model="currentUser.username" type="text" class="input" />
          </div>
          <div>
            <label for="manage-email" class="label">Email</label>
            <input id="manage-email" v-model="currentUser.email" type="email" class="input" />
          </div>
          <div>
            <label for="manage-role" class="label">Peran</label>
            <select id="manage-role" v-model="currentUser.urole_id" class="input">
              <option v-for="role in roles" :key="role.id" :value="role.id">
                {{ role.name }}
              </option>
            </select>
          </div>
        </div>
        <label for="manage-ban" class="mt-4 flex min-h-[2.5rem] items-center gap-2">
          <input
            id="manage-ban"
            v-model="currentUser.is_ban"
            type="checkbox"
            class="h-5 w-5 accent-red-600"
          />
          <span class="text-gray-700">Telah Diblokir</span>
        </label>
        <FormActions :busy="isSaving" text="Simpan Perubahan" @cancel="closeModal" />
      </form>
    </AppModal>

    <AppModal
      v-if="isInviteModalOpen"
      title="Undang Pengguna Baru"
      :error="modalErrorMessage"
      @close="closeInviteModal"
    >
      <form class="space-y-4" @submit.prevent="inviteUser">
        <div>
          <label for="invite-fullname" class="label">Nama Lengkap *</label>
          <input
            id="invite-fullname"
            v-model="inviteForm.fullname"
            type="text"
            class="input"
            required
          />
        </div>
        <div>
          <label for="invite-username" class="label">Nama Pengguna *</label>
          <input
            id="invite-username"
            v-model="inviteForm.username"
            type="text"
            class="input"
            required
          />
        </div>
        <div>
          <label for="invite-email" class="label">Email *</label>
          <input id="invite-email" v-model="inviteForm.email" type="email" class="input" required />
        </div>
        <FormActions
          :busy="isInviting"
          text="Kirim Undangan"
          busy-text="Mengirim Undangan..."
          @cancel="closeInviteModal"
        />
      </form>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import defaultAvatar from '@/assets/profile.png'
import AppIcon from '@/components/ui/AppIcon.vue'
import AppModal from '@/components/ui/AppModal.vue'
import DataTable from '@/components/ui/DataTable.vue'
import FormActions from '@/components/ui/FormActions.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { apiFetch } from '@/lib/api'
import { toast } from '@/lib/toast'

// --- STATE MANAGEMENT ---
const users = ref([])
const roles = ref([])
const isLoading = ref(true)
const isSaving = ref(false)
const errorMessage = ref('')
const modalErrorMessage = ref('')

// Modal State
const isModalOpen = ref(false)
const currentUser = ref({})
const originalUser = ref({})

// Invite Modal State
const isInviteModalOpen = ref(false)
const isInviting = ref(false)
const inviteForm = ref({ fullname: '', username: '', email: '' })

// --- DATA FETCHING ---
const fetchInitialData = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const [usersResult, rolesResult] = await Promise.all([
      apiFetch('/admin/users'),
      apiFetch('/roles'),
    ])

    const loggedInUserId = localStorage.getItem('userId')
    if (loggedInUserId) {
      users.value = usersResult.data.filter((user) => user.id !== loggedInUserId)
    } else {
      users.value = usersResult.data
    }

    roles.value = rolesResult.data
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// --- MODAL AND CRUD LOGIC ---
const openManageModal = (user) => {
  modalErrorMessage.value = ''
  originalUser.value = { ...user }
  currentUser.value = { ...user }
  isModalOpen.value = true
}

const closeModal = () => {
  isModalOpen.value = false
}

const saveChanges = async () => {
  isSaving.value = true
  modalErrorMessage.value = ''
  const updates = []

  const profilePayload = {}
  if (currentUser.value.fullname !== originalUser.value.fullname)
    profilePayload.fullname = currentUser.value.fullname
  if (currentUser.value.username !== originalUser.value.username)
    profilePayload.username = currentUser.value.username
  if (currentUser.value.email !== originalUser.value.email)
    profilePayload.email = currentUser.value.email
  if (currentUser.value.urole_id !== originalUser.value.urole_id)
    profilePayload.urole_id = currentUser.value.urole_id

  if (Object.keys(profilePayload).length > 0) {
    updates.push(['', profilePayload])
  }

  // First, because the profile update can change the username in the URL
  if (currentUser.value.is_ban !== originalUser.value.is_ban) {
    updates.unshift(['/ban', { is_ban: currentUser.value.is_ban }])
  }

  if (updates.length === 0) {
    modalErrorMessage.value = 'Tidak ada perubahan untuk disimpan.'
    isSaving.value = false
    return
  }

  try {
    for (const [path, payload] of updates) {
      await apiFetch(`/admin/users/${originalUser.value.username}${path}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
    }
    toast(`Pengguna "${currentUser.value.fullname}" berhasil diperbarui.`)
    closeModal()
    fetchInitialData()
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

// Invite User Logic
const openInviteModal = () => {
  modalErrorMessage.value = ''
  inviteForm.value = { fullname: '', username: '', email: '' }
  isInviteModalOpen.value = true
}

const closeInviteModal = () => {
  isInviteModalOpen.value = false
}

const inviteUser = async () => {
  isInviting.value = true
  modalErrorMessage.value = ''
  try {
    const payload = {
      ...inviteForm.value,
      frontend_url: import.meta.env.VITE_FRONTEND_URL,
    }
    await apiFetch('/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    toast(`Undangan untuk "${payload.fullname}" berhasil dikirim.`)
    closeInviteModal()
    fetchInitialData()
  } catch (error) {
    modalErrorMessage.value = error.message
  } finally {
    isInviting.value = false
  }
}

// --- LIFECYCLE ---
onMounted(fetchInitialData)
</script>
