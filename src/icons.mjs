const icons = {
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  up:'<path d="M5 19 19 5M6 5h13v13"/>',
  phone:'<path d="M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 1-1 2-2 2C11 21 3 13 3 5q0-2 2-2Z"/>',
  location:'<path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  close:'<path d="m5 5 14 14m0-14L5 19"/>',
  menu:'<path d="M2 8h20M2 16h20"/>',
  plus:'<path d="M3 12h18M12 3v18"/>',
  vk:'<path fill="currentColor" stroke="none" d="M1 5h4.2c.4 4.1 2.2 7.3 4.7 8.3V5h3.8v4.7c2.4-.2 4.3-2.7 5-4.7h3.8a9.3 9.3 0 0 1-4.6 6.4c2.6.9 4.5 3.5 5.2 6.6h-4.2c-.8-2.5-2.6-4.5-5.2-4.8V18H12C5.7 18 1.6 13.7 1 5Z"/>'
}
export const icon=(name,cls='')=>`<svg class="icon ${cls}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
export const symbol=`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="48" viewBox="0 0 56 48" fill="none" aria-hidden="true"><path fill="#ff702e" d="M0 22 39 9v35h-7V18L7 26v18H0z"/><path fill="#fff" d="M15 13V0l40 13v31h-7V18L22 9v2zM15 27l7-2v19h-7z"/></svg>`
