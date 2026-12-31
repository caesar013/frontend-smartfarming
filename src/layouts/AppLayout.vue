<template>
  <div class="flex h-dvh flex-col bg-brand-bg lg:flex-row" @keydown.esc="isMenuOpen = false">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold"
    >
      Lompat ke isi halaman
    </a>

    <!-- Top bar, phones and tablets -->
    <div
      class="flex flex-shrink-0 items-center gap-2 bg-brand-primary px-2 py-1.5 text-white lg:hidden"
    >
      <button
        ref="menuButton"
        type="button"
        class="rounded-lg p-2.5 hover:bg-white/10 focus-visible:outline-white"
        aria-label="Buka menu"
        aria-controls="sidebar"
        :aria-expanded="isMenuOpen"
        @click="openMenu"
      >
        <AppIcon name="menu" class="h-6 w-6" />
      </button>
      <span class="flex-1 text-lg font-bold">Agrilink Vocpro</span>
      <span class="pr-2 text-sm tabular-nums">{{ clock.time }}</span>
    </div>

    <div
      v-if="isMenuOpen"
      class="fixed inset-0 z-30 bg-black/50 lg:hidden"
      @click="isMenuOpen = false"
    />

    <!-- Sidebar. "invisible" also takes the closed drawer out of the tab order -->
    <aside
      id="sidebar"
      :class="[
        'fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-shrink-0 flex-col bg-brand-primary text-white duration-200 ease-out motion-reduce:transition-none lg:visible lg:static lg:w-64 lg:translate-x-0',
        // Visibility only animates on close: on open it must flip at once to take the focus
        isMenuOpen
          ? 'translate-x-0 transition-transform'
          : 'invisible -translate-x-full transition-[transform,visibility]',
      ]"
    >
      <div class="flex items-start justify-between border-b border-white/20 px-5 py-4">
        <div>
          <p class="text-xl font-bold">Agrilink Vocpro</p>
          <p class="mt-0.5 text-sm tabular-nums text-white/80">
            {{ clock.date }}, {{ clock.time }}
          </p>
        </div>
        <button
          ref="closeButton"
          type="button"
          class="-mr-2 -mt-1 rounded-lg p-2.5 hover:bg-white/10 focus-visible:outline-white lg:hidden"
          aria-label="Tutup menu"
          @click="isMenuOpen = false"
        >
          <AppIcon name="close" class="h-5 w-5" />
        </button>
      </div>

      <nav class="flex-grow overflow-y-auto overscroll-contain px-3 py-3" aria-label="Menu utama">
        <div v-for="group in visibleGroups" :key="group.title ?? 'main'" class="mb-4">
          <h2 v-if="group.title" class="mb-1 px-3 text-sm font-semibold text-white/80">
            {{ group.title }}
          </h2>
          <ul class="space-y-0.5">
            <li v-for="item in group.items" :key="item.to">
              <RouterLink
                :to="item.to"
                class="flex min-h-[2.75rem] items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors hover:bg-white/10 focus-visible:outline-white lg:min-h-[2.375rem]"
                active-class="bg-white/20"
              >
                <AppIcon :name="item.icon" class="h-5 w-5" />
                {{ item.label }}
              </RouterLink>
            </li>
          </ul>
        </div>
      </nav>

      <div class="flex flex-shrink-0 items-center gap-1 border-t border-white/20 p-3">
        <RouterLink
          to="/app/profile"
          class="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-2 hover:bg-white/10 focus-visible:outline-white"
          active-class="bg-white/20"
        >
          <img
            :src="user?.avatar || defaultAvatar"
            alt=""
            class="h-9 w-9 flex-shrink-0 rounded-full object-cover"
          />
          <span class="truncate text-sm font-semibold">{{ user?.fullname ?? 'Memuat...' }}</span>
        </RouterLink>
        <button
          type="button"
          title="Keluar"
          aria-label="Keluar"
          class="flex-shrink-0 rounded-lg p-2.5 hover:bg-white/10 focus-visible:outline-white"
          @click="logout"
        >
          <AppIcon name="logout" class="h-5 w-5" />
        </button>
      </div>
    </aside>

    <main
      id="main"
      ref="main"
      tabindex="-1"
      class="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 focus:outline-none sm:p-6 lg:p-8"
    >
      <div class="mx-auto max-w-screen-2xl">
        <RouterView />
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import defaultAvatar from '@/assets/profile.png'
import AppIcon from '@/components/ui/AppIcon.vue'
import { API_URL, request } from '@/lib/api'
import { clearSession, isAdmin, userRole } from '@/lib/session'

const NAV_GROUPS = [
  {
    items: [
      { to: '/app/dashboard', icon: 'home', label: 'Beranda' },
      { to: '/app/price-prediction', icon: 'chart-pie', label: 'Prediksi Harga' },
      { to: '/app/price-trend', icon: 'trending-up', label: 'Tren Harga' },
      { to: '/app/recommendations', icon: 'light-bulb', label: 'Rekomendasi' },
      { to: '/app/history', icon: 'report', label: 'Data Historis' },
      { to: '/app/batch', icon: 'collection', label: 'Kelola Batch Tanam' },
      { to: '/app/control-history', icon: 'clipboard', label: 'Riwayat Kontrol' },
      { to: '/app/automation', icon: 'cog', label: 'Otomatisasi' },
    ],
  },
  {
    title: 'Manajemen Data Master',
    admin: true,
    items: [
      { to: '/app/admin/plants', icon: 'sprout', label: 'Kelola Tanaman' },
      { to: '/app/admin/fertilizers', icon: 'beaker', label: 'Kelola Pupuk' },
      { to: '/app/admin/locations', icon: 'map-pin', label: 'Kelola Lokasi' },
      { to: '/app/admin/bed-locations', icon: 'grid', label: 'Kelola Lokasi Bedengan' },
    ],
  },
  {
    title: 'Manajemen Perangkat',
    admin: true,
    items: [
      { to: '/app/admin/sensor-types', icon: 'chip', label: 'Kelola Tipe Sensor' },
      { to: '/app/admin/sensors', icon: 'signal', label: 'Kelola Sensor' },
      { to: '/app/admin/actuator-types', icon: 'cube', label: 'Kelola Tipe Aktuator' },
      { to: '/app/admin/actuators', icon: 'bolt', label: 'Kelola Aktuator' },
      { to: '/app/health-check', icon: 'check-circle', label: 'Kesehatan Perangkat' },
    ],
  },
  {
    title: 'Konfigurasi Sistem',
    admin: true,
    items: [
      { to: '/app/admin/growth-parameters', icon: 'adjustments', label: 'Parameter Pertumbuhan' },
      { to: '/app/admin/fertilizer-schedules', icon: 'calendar', label: 'Jadwal Pemupukan' },
    ],
  },
  {
    title: 'Manajemen Pengguna',
    admin: true,
    items: [{ to: '/app/admin/users', icon: 'users', label: 'Kelola Pengguna' }],
  },
]
const visibleGroups = computed(() => NAV_GROUPS.filter((group) => !group.admin || isAdmin.value))

const router = useRouter()
const route = useRoute()
const user = ref(null)

// --- MOBILE MENU ---
const isMenuOpen = ref(false)
const main = ref(null)
const menuButton = ref(null)
const closeButton = ref(null)

const openMenu = async () => {
  isMenuOpen.value = true
  await nextTick()
  closeButton.value.focus()
}

watch(isMenuOpen, (isOpen) => {
  if (!isOpen) menuButton.value?.focus()
})

// The page scrolls inside <main>, so the router cannot reset the position itself
watch(
  () => route.path,
  () => {
    isMenuOpen.value = false
    main.value.scrollTop = 0
  },
)

// --- CLOCK, in farm time whatever the device is set to ---
const now = ref(new Date())
let clockInterval
const clock = computed(() => ({
  date: now.value.toLocaleDateString('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }),
  time: `${now.value.toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' })} WIB`,
}))

const fetchUser = async () => {
  try {
    const result = await request('/auth/me')
    user.value = result.data
    userRole.value = result.data.role.name
    localStorage.setItem('userRole', result.data.role.name)
    localStorage.setItem('userId', result.data.id)
  } catch (error) {
    console.error('Terjadi kesalahan saat mengambil data pengguna:', error)
  }
}

const logout = async () => {
  const token = localStorage.getItem('authToken')
  if (token) {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
    } catch (error) {
      console.error('Panggilan API logout gagal, sesi akan dihapus secara lokal.', error)
    }
  }
  clearSession()
  user.value = null
  router.push('/login')
}

onMounted(() => {
  fetchUser()
  clockInterval = setInterval(() => (now.value = new Date()), 1000)
})

onUnmounted(() => clearInterval(clockInterval))
</script>
