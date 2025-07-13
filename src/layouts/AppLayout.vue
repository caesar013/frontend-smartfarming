<template>
  <div class="flex h-screen bg-brand-bg">
    <!-- Sidebar -->
    <aside class="w-64 flex-shrink-0 bg-brand-primary text-white flex flex-col">
      <div class="h-20 flex items-center justify-center text-2xl font-bold">
        Agrilink Vocpro
      </div>
      <nav class="flex-grow px-4">
        <ul>
          <li class="mb-2">
            <RouterLink to="/dashboard" class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors" active-class="bg-white bg-opacity-20">
              <!-- Dashboard Icon -->
              <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
              <span>Dashboard</span>
            </RouterLink>
          </li>
          <li class="mb-2">
            <RouterLink to="/history" class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors" active-class="bg-white bg-opacity-20">
               <!-- History Icon -->
              <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V7a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              <span>Data Historis</span>
            </RouterLink>
          </li>
           <li class="mb-2">
            <RouterLink to="/batch" class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors" active-class="bg-white bg-opacity-20">
               <!-- Plant Icon -->
              <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <span>Kelola Batch Tanaman</span>
            </RouterLink>
          </li>
           <li class="mb-2">
            <RouterLink to="/control-history" class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors" active-class="bg-white bg-opacity-20">
               <!-- Control History Icon -->
              <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
              <span>Riwayat Kontrol</span>
            </RouterLink>
          </li>
        </ul>
      </nav>
      <div class="p-4 border-t border-white border-opacity-20">
        <div class="flex items-center">
          <!-- User Icon -->
          <svg class="w-10 h-10 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
          <div class="flex-grow">
            <!-- This could be made dynamic by fetching user data -->
            <p class="font-semibold">Abraham Caesar</p>
          </div>
          <button @click="logout" title="Logout" class="text-white hover:text-red-400 p-2 rounded-full hover:bg-white hover:bg-opacity-10">
             <!-- Logout Icon -->
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 p-8 overflow-y-auto">
      <RouterView /> <!-- Child routes will be rendered here -->
    </main>
  </div>
</template>

<script setup>
import { RouterLink, RouterView, useRouter } from 'vue-router';

const router = useRouter();

const logout = async () => {
  const token = localStorage.getItem('authToken');

  if (!token) {
    // If for some reason there's no token, just redirect
    router.push('/login');
    return;
  }

  try {
    // Call the logout API endpoint to invalidate the token on the server
    await fetch(`${import.meta.env.VITE_API_URL}/auth/logout`, {
      method: 'POST', // Or 'DELETE', depending on your API design
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      }
    });
    console.log('Successfully logged out on the server.');
  } catch (error) {
    console.error('Failed to logout on server, but logging out on client anyway.', error);
  } finally {
    // ALWAYS remove the token and redirect, even if the API call fails
    localStorage.removeItem('authToken');
    router.push('/login');
  }
};
</script>
`
