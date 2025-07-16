<template>
  <div class="flex h-screen bg-brand-bg">
    <!-- Sidebar -->
    <aside class="w-64 flex-shrink-0 bg-brand-primary text-white flex flex-col">
      <div class="h-20 flex items-center justify-center text-2xl font-bold">Agrilink Vocpro</div>
      <nav class="flex-grow px-4">
        <!-- User Menu -->
        <ul>
          <li class="mb-2">
            <RouterLink
              to="/app/dashboard"
              class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
              active-class="bg-white bg-opacity-20"
            >
              <svg
                class="w-6 h-6 mr-3 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                ></path>
              </svg>
              <span>Dashboard</span>
            </RouterLink>
          </li>
          <li class="mb-2">
            <RouterLink
              to="/app/history"
              class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
              active-class="bg-white bg-opacity-20"
            >
              <svg
                class="w-6 h-6 mr-3 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V7a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                ></path>
              </svg>
              <span>Data Historis</span>
            </RouterLink>
          </li>
          <li class="mb-2">
            <RouterLink
              to="/app/batch"
              class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
              active-class="bg-white bg-opacity-20"
            >
              <svg
                class="w-6 h-6 mr-3 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
              <span>Kelola Batch Tanaman</span>
            </RouterLink>
          </li>
          <li class="mb-2">
            <RouterLink
              to="/app/control-history"
              class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
              active-class="bg-white bg-opacity-20"
            >
              <svg
                class="w-6 h-6 mr-3 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                ></path>
              </svg>
              <span>Riwayat Kontrol</span>
            </RouterLink>
          </li>
          <li class="mb-2">
            <RouterLink
              to="/app/automation"
              class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
              active-class="bg-white bg-opacity-20"
            >
              <svg
                class="w-6 h-6 mr-3 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.096 2.572-1.065z"
                ></path>
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                ></path>
              </svg>
              <span>Automation</span>
            </RouterLink>
          </li>
        </ul>

        <!-- Admin Menu -->
        <div v-if="userRole === 'Admin'" class="mt-6">
          <h3 class="px-3 text-xs font-semibold uppercase text-white text-opacity-70 mb-2">
            Admin
          </h3>
          <ul>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/plants"
                class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
                active-class="bg-white bg-opacity-20"
              >
                <svg
                  class="w-6 h-6 mr-3 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                  ></path>
                </svg>
                <span>Manage Plants</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/locations"
                class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
                active-class="bg-white bg-opacity-20"
              >
                <svg
                  class="w-6 h-6 mr-3 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  ></path>
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  ></path>
                </svg>
                <span>Manage Locations</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/actuator-types"
                class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
                active-class="bg-white bg-opacity-20"
              >
                <svg
                  class="w-6 h-6 mr-3 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.096 2.572-1.065z"
                  ></path>
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  ></path>
                </svg>
                <span>Manage Actuator Types</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/actuators"
                class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
                active-class="bg-white bg-opacity-20"
              >
                <svg
                  class="w-6 h-6 mr-3 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  ></path>
                </svg>
                <span>Manage Actuators</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/users"
                class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
                active-class="bg-white bg-opacity-20"
              >
                <svg
                  class="w-6 h-6 mr-3 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  ></path>
                </svg>
                <span>Manage Users</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/growth-parameters"
                class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
                active-class="bg-white bg-opacity-20"
              >
                <!-- Icon for Growth Parameters -->
                <svg
                  class="w-6 h-6 mr-3 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                  ></path>
                </svg>
                <span>Growth Parameters</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/sensor-types"
                class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
                active-class="bg-white bg-opacity-20"
              >
                <!-- Icon for Sensor Types -->
                <svg
                  class="w-6 h-6 mr-3 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  ></path>
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  ></path>
                </svg>
                <span>Manage Sensor Types</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/sensors"
                class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
                active-class="bg-white bg-opacity-20"
              >
                <!-- Icon for Sensors -->
                <svg
                  class="w-6 h-6 mr-3 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  ></path>
                </svg>
                <span>Manage Sensors</span>
              </RouterLink>
            </li>
          </ul>
        </div>
      </nav>
      <div class="p-4 border-t border-white border-opacity-20">
        <RouterLink to="/app/profile" class="flex items-center group">
          <img
            :src="user?.avatar || defaultAvatar"
            alt="User Avatar"
            class="w-10 h-10 rounded-full object-cover mr-3 border-2 border-white flex-shrink-0"
          />
          <div class="flex-grow">
            <p class="font-semibold group-hover:underline">{{ user?.fullname ?? 'Loading...' }}</p>
          </div>
          <button
            @click.stop.prevent="logout"
            title="Logout"
            class="text-white hover:text-red-400 p-2 rounded-full hover:bg-white hover:bg-opacity-10 z-10 flex-shrink-0"
          >
            <svg
              class="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              ></path>
            </svg>
          </button>
        </RouterLink>
      </div>
    </aside>

    <main class="flex-1 p-8 overflow-y-auto">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import defaultAvatar from '@/assets/profile.png'

const router = useRouter()
const user = ref(null)
const userRole = ref(localStorage.getItem('userRole'))

const fetchUser = async () => {
  const token = localStorage.getItem('authToken')
  if (!token) {
    router.push('/login')
    return
  }

  try {
    const apiUrl = `${import.meta.env.VITE_API_URL}/auth/me`
    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    })

    if (response.status === 401) {
      localStorage.removeItem('authToken')
      localStorage.removeItem('userRole')
      localStorage.removeItem('userId') // Also clear user ID
      router.push('/login')
      return
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch user data. Status: ${response.status}`)
    }

    const result = await response.json()
    user.value = result.data
    const roleName = result.data?.role?.name || 'User'
    const userId = result.data?.id

    localStorage.setItem('userRole', roleName)
    if (userId) {
      localStorage.setItem('userId', userId)
    }
    userRole.value = roleName
  } catch (error) {
    console.error('Could not fetch user data:', error)
  }
}

const logout = async () => {
  const token = localStorage.getItem('authToken')
  if (!token) {
    router.push('/login')
    return
  }
  try {
    const apiUrl = `${import.meta.env.VITE_API_URL}/auth/logout`
    await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    })
  } catch (error) {
    console.error('Failed to logout on server.', error)
  } finally {
    localStorage.removeItem('authToken')
    localStorage.removeItem('userRole')
    localStorage.removeItem('userId')
    router.push('/login')
  }
}

onMounted(() => {
  fetchUser()
})
</script>
