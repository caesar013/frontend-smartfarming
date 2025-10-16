<template>
  <div class="flex h-screen bg-brand-bg">
    <!-- Sidebar -->
    <aside class="w-64 flex-shrink-0 bg-brand-primary text-white flex flex-col">
      <!-- Logo -->
      <div class="h-20 flex items-center justify-center border-b border-white border-opacity-20">
        <h1 class="text-2xl font-bold tracking-wider">Agrilink Vocpro</h1>
      </div>

      <!-- Navigation -->
      <nav class="flex-grow p-4 overflow-y-auto">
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
              <span class="whitespace-nowrap">Beranda</span>
            </RouterLink>
          </li>

          <li class="mb-2">
            <RouterLink
              to="/app/price-prediction"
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
                  d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
                ></path>
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
                ></path>
              </svg>
              <span class="whitespace-nowrap">Prediksi Harga</span>
            </RouterLink>
          </li>
          <li class="mb-2">
            <RouterLink
              to="/app/price-trend"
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
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                ></path>
              </svg>
              <span class="whitespace-nowrap">Tren Harga</span>
            </RouterLink>
          </li>
          <li class="mb-2">
            <RouterLink
              to="/app/recommendations"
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
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                ></path>
              </svg>
              <span class="whitespace-nowrap">Rekomendasi</span>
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
              <span class="whitespace-nowrap">Data Historis</span>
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
              <span class="whitespace-nowrap">Kelola Batch Tanam</span>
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
              <span class="whitespace-nowrap">Riwayat Kontrol</span>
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
              <span class="whitespace-nowrap">Otomatisasi</span>
            </RouterLink>
          </li>
        </ul>

        <div v-if="userRole === 'Admin'">
          <h3 class="px-3 text-xs font-semibold uppercase text-white text-opacity-70 mb-2 mt-6">
            Manajemen Data Master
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
                    d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6H8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
                  ></path>
                </svg>
                <span class="whitespace-nowrap">Kelola Tanaman</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/fertilizers"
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
                    d="M12 21a9.004 9.004 0 008.32-6.032v0c0-.22-.02-.438-.05-.65A9.01 9.01 0 0012 3c-1.39 0-2.734.254-3.974.718A9.006 9.006 0 003 12c0 3.314 1.79 6.22 4.418 7.787a9.01 9.01 0 004.582 1.213zM12 3v9m0 9v-9m0-9H7.82A9.002 9.002 0 003 12m9 9h4.18A9.002 9.002 0 0021 12M3 12h18"
                  ></path>
                </svg>
                <span class="whitespace-nowrap">Kelola Pupuk</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/locations"
                class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
                active-class="bg-white bg-opacity-20"
              >
                <!-- Ikon untuk Lokasi -->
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
                <span>Kelola Lokasi</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/bed-locations"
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
                <span class="whitespace-nowrap">Kelola Lokasi Bedengan</span>
              </RouterLink>
            </li>
          </ul>

          <h3 class="px-3 text-xs font-semibold uppercase text-white text-opacity-70 mb-2 mt-6">
            Manajemen Perangkat
          </h3>
          <ul>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/sensor-types"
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
                <span class="whitespace-nowrap">Kelola Tipe Sensor</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/sensors"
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
                <span class="whitespace-nowrap">Kelola Sensor</span>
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
                <span class="whitespace-nowrap">Kelola Tipe Aktuator</span>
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
                <span class="whitespace-nowrap">Kelola Aktuator</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/health-check"
                class="flex items-center p-3 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors"
                active-class="bg-white bg-opacity-20"
              >
                <!-- Icon for Health Check -->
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
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
                <span class="whitespace-nowrap">Kesehatan Perangkat</span>
              </RouterLink>
            </li>
          </ul>

          <h3 class="px-3 text-xs font-semibold uppercase text-white text-opacity-70 mb-2 mt-6">
            Konfigurasi Sistem
          </h3>
          <ul>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/growth-parameters"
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
                    d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M12 6V3m0 18v-3M7.05 7.05l-1.414-1.414M18.364 18.364l-1.414-1.414M12 18a6 6 0 100-12 6 6 0 000 12z"
                  ></path>
                </svg>
                <span class="whitespace-nowrap">Parameter Pertumbuhan</span>
              </RouterLink>
            </li>
            <li class="mb-2">
              <RouterLink
                to="/app/admin/fertilizer-schedules"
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
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  ></path>
                </svg>
                <span class="whitespace-nowrap">Jadwal Pemupukan</span>
              </RouterLink>
            </li>
          </ul>

          <h3 class="px-3 text-xs font-semibold uppercase text-white text-opacity-70 mb-2 mt-6">
            Manajemen Pengguna
          </h3>
          <ul>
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
                <span class="whitespace-nowrap">Kelola Pengguna</span>
              </RouterLink>
            </li>
          </ul>
        </div>
      </nav>

      <!-- User Profile Section -->
      <div class="p-4 border-t border-white border-opacity-20 flex-shrink-0">
        <RouterLink to="/app/profile" class="flex items-center group">
          <img
            :src="user?.avatar || defaultAvatar"
            alt="Avatar Pengguna"
            class="w-10 h-10 rounded-full object-cover mr-3 flex-shrink-0"
          />
          <div class="flex-grow overflow-hidden">
            <p class="font-semibold group-hover:underline whitespace-nowrap truncate">
              {{ user?.fullname ?? 'Memuat...' }}
            </p>
          </div>
          <button
            @click.stop.prevent="logout"
            title="Keluar"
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

    <!-- Main Content -->
    <main class="flex-1 p-8 overflow-y-auto">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
// No changes needed for the script section
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import defaultAvatar from '@/assets/profile.png'

const router = useRouter()
const user = ref(null)
const userRole = ref(localStorage.getItem('userRole'))
const ws = ref(null)

const fetchUser = async () => {
  const token = localStorage.getItem('authToken')
  if (!token) {
    logout()
    return
  }
  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })

    if (response.status === 401) {
      console.error('Kesalahan autentikasi: Token tidak valid atau kedaluwarsa.')
      logout()
      return
    }
    if (!response.ok) {
      throw new Error('Gagal mengambil data pengguna.')
    }

    const result = await response.json()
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
      await fetch(`${import.meta.env.VITE_API_URL}/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
    } catch (error) {
      console.error('Panggilan API logout gagal, sesi akan dihapus secara lokal.', error)
    }
  }
  localStorage.removeItem('authToken')
  localStorage.removeItem('userRole')
  localStorage.removeItem('userId')
  user.value = null
  userRole.value = null
  router.push('/login')
}

watch(userRole, (newRole) => {
  if (newRole) {
    localStorage.setItem('userRole', newRole)
  } else {
    localStorage.removeItem('userRole')
  }
})

onMounted(() => {
  fetchUser()
})

onUnmounted(() => {
  if (ws.value) {
    ws.value.close()
  }
})
</script>
