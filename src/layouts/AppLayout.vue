<template>
  <div class="flex h-screen bg-brand-bg">
    <!-- Sidebar -->
    <aside class="w-64 flex-shrink-0 bg-brand-primary text-white flex flex-col">
      <div class="h-20 flex items-center justify-center text-2xl font-bold">Agrilink Vocpro</div>
      <nav class="flex-grow px-4">
        <ul>
          <li class="mb-2">
            <!-- Dashboard Icon -->
            <RouterLink
              to="/app/dashboard"
              class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
              active-class="bg-white bg-opacity-20"
            >
              <svg
                class="w-6 h-6 mr-3"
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
            <!-- History Icon -->
            <RouterLink
              to="/app/history"
              class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
              active-class="bg-white bg-opacity-20"
            >
              <svg
                class="w-6 h-6 mr-3"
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
            <!-- Batch Management Icon -->
            <RouterLink
              to="/app/batch"
              class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
              active-class="bg-white bg-opacity-20"
            >
              <svg
                class="w-6 h-6 mr-3"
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
            <!-- Control History Icon -->
            <RouterLink
              to="/app/control-history"
              class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
              active-class="bg-white bg-opacity-20"
            >
              <svg
                class="w-6 h-6 mr-3"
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
              <!-- Automation Icon -->
              <svg
                class="w-6 h-6 mr-3"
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
      </nav>
      <div class="p-4 border-t border-white border-opacity-20">
        <div class="flex items-center">
          <svg
            class="w-10 h-10 mr-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            ></path>
          </svg>
          <div class="flex-grow">
            <!-- DYNAMIC USER NAME -->
            <p class="font-semibold">{{ user?.fullname ?? 'Loading...' }}</p>
          </div>
          <button
            @click="logout"
            title="Logout"
            class="text-white hover:text-red-400 p-2 rounded-full hover:bg-white hover:bg-opacity-10"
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
        </div>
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

const router = useRouter()
const user = ref(null) // State to hold the logged-in user's data

// Function to fetch the current user's data
const fetchUser = async () => {
  const token = localStorage.getItem('authToken')
  if (!token) {
    // No token found, ensure user is redirected to login.
    // The router guard will handle this, but this is an extra safety check.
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

    // Specifically check for 401 Unauthorized status
    if (response.status === 401) {
      // Token is invalid or expired. Force logout.
      console.error('Authentication error: Token is invalid. Logging out.')
      localStorage.removeItem('authToken')
      router.push('/login')
      return
    }

    if (!response.ok) {
      // Handle other server errors without logging out
      throw new Error(`Failed to fetch user data. Status: ${response.status}`)
    }

    const result = await response.json()
    user.value = result.data
  } catch (error) {
    // This will now only catch network errors or other non-401 issues.
    // We no longer log the user out for these temporary problems.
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
    router.push('/login')
  }
}

// Fetch user data when the layout component is first mounted
onMounted(() => {
  fetchUser()
})
</script>
