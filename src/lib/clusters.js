// 0 Penyiraman, 1 Pemupukan, 2 Suhu Tinggi, 3 Optimal
const BADGES = ['badge-blue', 'badge-yellow', 'badge-red', 'badge-green']

export const clusterBadge = (cluster) => BADGES[cluster] ?? 'badge-blue'
