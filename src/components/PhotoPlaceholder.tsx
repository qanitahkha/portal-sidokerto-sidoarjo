/** Bingkai foto kosong, dipakai sampai foto asli diunggah lewat admin. */
export function PhotoPlaceholder() {
  return (
    <svg viewBox="0 0 80 100" className="w-full h-full" role="img" aria-label="Foto belum tersedia">
      <rect width="80" height="100" fill="#EDF3EF" />
      <circle cx="40" cy="38" r="17" fill="#B9C9BF" />
      <path d="M10 100 C10 72 24 62 40 62 S70 72 70 100 Z" fill="#B9C9BF" />
    </svg>
  );
}
