import { useEffect, useRef } from 'react';

export interface LightboxImage { src: string; title: string; caption?: string }

interface Props { items: LightboxImage[]; index: number | null; onChange: (i: number | null) => void }

/** Penampil foto layar penuh: tombol, panah keyboard, Esc, dan geser di HP. */
export function Lightbox({ items, index, onChange }: Props) {
  const startX = useRef<number | null>(null);
  const open = index !== null && !!items[index];
  const move = (d: number) => index !== null && onChange((index + d + items.length) % items.length);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onChange(null);
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', key);
      document.body.style.overflow = '';
    };
  });

  if (!open) return null;
  const item = items[index as number];
  const btn = 'min-w-12 h-12 px-4 rounded-full bg-white/15 hover:bg-white/30 text-white text-sm font-semibold cursor-pointer';
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-[60] bg-black/90 flex flex-col items-center justify-center p-4 gap-4"
      onClick={() => onChange(null)}
      onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (startX.current === null) return;
        const dx = e.changedTouches[0].clientX - startX.current;
        if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
        startX.current = null;
      }}
    >
      <img src={item.src} alt={item.title} className="max-w-full max-h-[68vh] rounded-lg object-contain pop-in" onClick={(e) => e.stopPropagation()} />
      <div className="text-center max-w-xl" onClick={(e) => e.stopPropagation()}>
        <p className="text-white font-semibold">{item.title}</p>
        {item.caption && <p className="text-white/75 text-sm mt-1">{item.caption}</p>}
      </div>
      <div className="flex gap-3" onClick={(e) => e.stopPropagation()}>
        {items.length > 1 && <button type="button" className={btn} onClick={() => move(-1)}>← Sebelumnya</button>}
        <button type="button" className={btn} onClick={() => onChange(null)} autoFocus>Tutup</button>
        {items.length > 1 && <button type="button" className={btn} onClick={() => move(1)}>Berikutnya →</button>}
      </div>
    </div>
  );
}
