// Moroccan cities (city-centre coordinates, decimal degrees).
// The Habous calculation is astronomical: a few km of offset
// changes the result by less than one minute.
export const CITIES = [
  { name: 'Agadir', region: 'Souss-Massa', lat: 30.4278, lng: -9.5981 },
  { name: 'Aït Melloul', region: 'Souss-Massa', lat: 30.3347, lng: -9.4889 },
  { name: 'Aït Ourir', region: 'Marrakech-Safi', lat: 31.5667, lng: -7.6667 },
  { name: 'Al Hoceima', region: 'Tanger-Tétouan', lat: 35.2517, lng: -3.9372 },
  { name: 'Asilah', region: 'Tanger-Tétouan', lat: 35.4650, lng: -6.0350 },
  { name: 'Azemmour', region: 'Casablanca-Settat', lat: 33.2895, lng: -8.3422 },
  { name: 'Azilal', region: 'Béni Mellal-Khénifra', lat: 31.9670, lng: -6.5710 },
  { name: 'Azrou', region: 'Fès-Meknès', lat: 33.4342, lng: -5.2214 },
  { name: 'Béni Mellal', region: 'Béni Mellal-Khénifra', lat: 32.3373, lng: -6.3498 },
  { name: 'Benguerir', region: 'Marrakech-Safi', lat: 32.2353, lng: -7.9548 },
  { name: 'Benslimane', region: 'Casablanca-Settat', lat: 33.6167, lng: -7.1167 },
  { name: 'Berkane', region: 'Oriental', lat: 34.9205, lng: -2.3194 },
  { name: 'Berrechid', region: 'Casablanca-Settat', lat: 33.2656, lng: -7.5873 },
  { name: 'Biougra', region: 'Souss-Massa', lat: 30.2530, lng: -9.3700 },
  { name: 'Bouarfa', region: 'Oriental', lat: 32.5333, lng: -1.9667 },
  { name: 'Boujdour', region: 'Laâyoune-Sakia', lat: 26.1250, lng: -14.4800 },
  { name: 'Bouznika', region: 'Casablanca-Settat', lat: 33.7890, lng: -7.1600 },
  { name: 'Casablanca', region: 'Casablanca-Settat', lat: 33.5731, lng: -7.5898 },
  { name: 'Chefchaouen', region: 'Tanger-Tétouan', lat: 35.1688, lng: -5.2636 },
  { name: 'Chichaoua', region: 'Marrakech-Safi', lat: 31.5333, lng: -8.7667 },
  { name: 'Dakhla', region: 'Dakhla-Oued Ed-Dahab', lat: 23.6848, lng: -15.9570 },
  { name: 'Deroua', region: 'Casablanca-Settat', lat: 33.4200, lng: -7.5300 },
  { name: 'Demnate', region: 'Béni Mellal-Khénifra', lat: 31.7340, lng: -7.0042 },
  { name: 'Driouch', region: 'Oriental', lat: 35.0167, lng: -3.4000 },
  { name: 'El Hajeb', region: 'Fès-Meknès', lat: 33.6900, lng: -5.3700 },
  { name: 'El Jadida', region: 'Casablanca-Settat', lat: 33.2316, lng: -8.5007 },
  { name: 'Errachidia', region: 'Drâa-Tafilalet', lat: 31.9314, lng: -4.4244 },
  { name: 'Essaouira', region: 'Marrakech-Safi', lat: 31.5085, lng: -9.7595 },
  { name: 'Fès', region: 'Fès-Meknès', lat: 34.0181, lng: -5.0078 },
  { name: 'Figuig', region: 'Oriental', lat: 32.1167, lng: -1.2333 },
  { name: 'Fnideq', region: 'Tanger-Tétouan', lat: 35.8500, lng: -5.3500 },
  { name: 'Fquih Ben Salah', region: 'Béni Mellal-Khénifra', lat: 32.5018, lng: -6.6867 },
  { name: 'Guelmim', region: 'Guelmim-Oued Noun', lat: 28.9870, lng: -10.0574 },
  { name: 'Guercif', region: 'Oriental', lat: 34.2333, lng: -3.3500 },
  { name: 'Ifrane', region: 'Fès-Meknès', lat: 33.5228, lng: -5.1108 },
  { name: 'Imouzzer', region: 'Fès-Meknès', lat: 33.7230, lng: -5.0170 },
  { name: 'Inezgane', region: 'Souss-Massa', lat: 30.3574, lng: -9.5370 },
  { name: 'Jerada', region: 'Oriental', lat: 34.3100, lng: -2.1644 },
  { name: 'Kelaat Sraghna', region: 'Marrakech-Safi', lat: 32.0500, lng: -7.4167 },
  { name: 'Kénitra', region: 'Rabat-Salé-Kénitra', lat: 34.2610, lng: -6.5802 },
  { name: 'Khenifra', region: 'Béni Mellal-Khénifra', lat: 32.9394, lng: -5.6685 },
  { name: 'Khémisset', region: 'Rabat-Salé-Kénitra', lat: 33.8242, lng: -6.0661 },
  { name: 'Khouribga', region: 'Béni Mellal-Khénifra', lat: 32.8811, lng: -6.9063 },
  { name: 'Ksar El Kébir', region: 'Tanger-Tétouan', lat: 35.0017, lng: -5.9039 },
  { name: 'Laâyoune', region: 'Laâyoune-Sakia', lat: 27.1253, lng: -13.1625 },
  { name: 'Larache', region: 'Tanger-Tétouan', lat: 35.1932, lng: -6.1557 },
  { name: 'Marrakech', region: 'Marrakech-Safi', lat: 31.6295, lng: -7.9811 },
  { name: "M'diq", region: 'Tanger-Tétouan', lat: 35.6833, lng: -5.3167 },
  { name: 'Meknès', region: 'Fès-Meknès', lat: 33.8935, lng: -5.5473 },
  { name: 'Midelt', region: 'Drâa-Tafilalet', lat: 32.6852, lng: -4.7339 },
  { name: 'Missour', region: 'Fès-Meknès', lat: 33.0500, lng: -3.9833 },
  { name: 'Mohammedia', region: 'Casablanca-Settat', lat: 33.6866, lng: -7.3830 },
  { name: 'Moulay Idriss', region: 'Fès-Meknès', lat: 34.0550, lng: -5.5230 },
  { name: 'Nador', region: 'Oriental', lat: 35.1688, lng: -2.9287 },
  { name: 'Nouaceur', region: 'Casablanca-Settat', lat: 33.3800, lng: -7.5800 },
  { name: 'Ouarzazate', region: 'Drâa-Tafilalet', lat: 30.9335, lng: -6.9370 },
  { name: 'Ouazzane', region: 'Tanger-Tétouan', lat: 34.8000, lng: -5.5833 },
  { name: 'Oued Zem', region: 'Béni Mellal-Khénifra', lat: 32.8625, lng: -6.5794 },
  { name: 'Oujda', region: 'Oriental', lat: 34.6814, lng: -1.9086 },
  { name: 'Oulad Teima', region: 'Souss-Massa', lat: 30.4167, lng: -9.2167 },
  { name: 'Rabat', region: 'Rabat-Salé-Kénitra', lat: 34.0209, lng: -6.8416 },
  { name: 'Safi', region: 'Marrakech-Safi', lat: 32.2994, lng: -9.2372 },
  { name: 'Salé', region: 'Rabat-Salé-Kénitra', lat: 34.0531, lng: -6.7985 },
  { name: 'Sefrou', region: 'Fès-Meknès', lat: 33.8303, lng: -4.8319 },
  { name: 'Settat', region: 'Casablanca-Settat', lat: 33.0010, lng: -7.6166 },
  { name: 'Sidi Bennour', region: 'Casablanca-Settat', lat: 32.6500, lng: -8.4333 },
  { name: 'Sidi Kacem', region: 'Rabat-Salé-Kénitra', lat: 34.2218, lng: -5.7078 },
  { name: 'Sidi Slimane', region: 'Rabat-Salé-Kénitra', lat: 34.2639, lng: -5.9203 },
  { name: 'Skhirat', region: 'Rabat-Salé-Kénitra', lat: 33.8528, lng: -7.0319 },
  { name: 'Smara', region: 'Laâyoune-Sakia', lat: 26.7390, lng: -11.6700 },
  { name: 'Souk El Arbaa', region: 'Rabat-Salé-Kénitra', lat: 34.6833, lng: -5.9667 },
  { name: 'Tan-Tan', region: 'Guelmim-Oued Noun', lat: 28.4380, lng: -11.1034 },
  { name: 'Tanger', region: 'Tanger-Tétouan', lat: 35.7595, lng: -5.8340 },
  { name: 'Taourirt', region: 'Oriental', lat: 34.4075, lng: -2.8975 },
  { name: 'Tarfaya', region: 'Laâyoune-Sakia', lat: 27.9370, lng: -12.9270 },
  { name: 'Targuist', region: 'Tanger-Tétouan', lat: 34.9333, lng: -4.3333 },
  { name: 'Taroudant', region: 'Souss-Massa', lat: 30.4703, lng: -8.8769 },
  { name: 'Taza', region: 'Fès-Meknès', lat: 34.2133, lng: -4.0103 },
  { name: 'Témara', region: 'Rabat-Salé-Kénitra', lat: 33.9287, lng: -6.9067 },
  { name: 'Tétouan', region: 'Tanger-Tétouan', lat: 35.5785, lng: -5.3684 },
  { name: 'Tiflet', region: 'Rabat-Salé-Kénitra', lat: 33.8917, lng: -6.3083 },
  { name: 'Tinghir', region: 'Drâa-Tafilalet', lat: 31.5147, lng: -5.5329 },
  { name: 'Tiznit', region: 'Souss-Massa', lat: 29.6974, lng: -9.7316 },
  { name: 'Youssoufia', region: 'Marrakech-Safi', lat: 32.2464, lng: -8.5329 },
  { name: 'Zagora', region: 'Drâa-Tafilalet', lat: 30.3306, lng: -5.8378 },
  { name: 'Zaio', region: 'Oriental', lat: 34.9667, lng: -2.7333 },
]

export function cityByName(name) {
  for (let i = 0; i < CITIES.length; i++) {
    if (CITIES[i].name === name) return CITIES[i]
  }
  return CITIES[17] // Casablanca
}

export function nearestCity(lat, lng) {
  let best = null
  let bestD = Infinity
  for (let i = 0; i < CITIES.length; i++) {
    const dLat = CITIES[i].lat - lat
    const dLng = (CITIES[i].lng - lng) * 0.85
    const d = dLat * dLat + dLng * dLng
    if (d < bestD) { bestD = d; best = CITIES[i] }
  }
  return best
}

// Quick-access cities shown first by the reference watch app.
export const FAVORITE_CITIES = ['Casablanca', 'Deroua', 'Rabat', 'Marrakech', 'Agadir', 'Tanger', 'Fès', 'Meknès']

// City pages for a paginated picker: page 0 is the quick-access
// list, then every city in alphabetical order.
export function cityPages(perPage) {
  const size = perPage || 7
  const pages = [FAVORITE_CITIES.slice(0, size).map((n) => cityByName(n))]
  for (let i = 0; i < CITIES.length; i += size) {
    pages.push(CITIES.slice(i, i + size))
  }
  return pages
}

// Alphabetical page containing a city (to open the picker in place).
export function cityPageOf(name, perPage) {
  const size = perPage || 7
  const idx = CITIES.findIndex((c) => c.name === name)
  if (idx < 0) return 0
  return 1 + Math.floor(idx / size)
}
