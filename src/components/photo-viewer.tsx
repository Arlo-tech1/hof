import { useEffect, useRef, useState } from 'react';
import { HofWordmark } from './brand-mark';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export type ViewerPhoto = { id: string; src: string; alt: string; title: string; year?: string };
export default function PhotoViewer({ photos, index, collection, onChange, onClose }: {
  photos: ViewerPhoto[]; index: number; collection: string; onChange: (index: number) => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const photo = photos[index];
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const backgrounds = [document.querySelector<HTMLElement>('.site-shell'), document.querySelector<HTMLElement>('.hof-site-header')].filter((el): el is HTMLElement => !!el);
    const previousInert = backgrounds.map(element => element.inert);
    backgrounds.forEach(element => { element.inert = true; });
    document.body.style.overflow = 'hidden';
    dialog.current?.querySelector<HTMLButtonElement>('.viewer-close')?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      backgrounds.forEach((element, i) => { element.inert = previousInert[i]; });
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    setLoaded(false);
    [photos[(index + 1) % photos.length], photos[(index - 1 + photos.length) % photos.length]].forEach(item => { const image = new Image(); image.src = item.src; });
    dialog.current?.querySelector<HTMLElement>('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  }, [index, photos]);
  const step = (direction: number) => onChange((index + direction + photos.length) % photos.length);
  if (!photo) return null;
  return createPortal(<div className='photo-viewer' role='dialog' aria-modal='true' aria-label={`${collection} photographs`} ref={dialog} data-lenis-prevent onKeyDown={event => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeRef.current(); }
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
    if (event.key === 'Tab') {
      const buttons = Array.from(dialog.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') || []);
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  }}>
    <header className='viewer-top'><span><HofWordmark /> <i>/</i> {collection}</span><span className='viewer-counter'>{String(index + 1).padStart(2,'0')} <i>/</i> {String(photos.length).padStart(2,'0')}</span><button type='button' className='viewer-close' aria-label='Close photograph' onClick={onClose}><X size={23} /></button></header>
    <div className='viewer-stage' onClick={event => { if (event.target === event.currentTarget) onClose(); }} onPointerDown={event => { if (event.pointerType === 'touch') touch.current = { x: event.clientX, y: event.clientY }; }} onPointerUp={event => {
      if (!touch.current) return;
      const dx = event.clientX - touch.current.x, dy = event.clientY - touch.current.y;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
      touch.current = null;
    }}>
      {photos.length > 1 ? <button type='button' className='viewer-prev' aria-label='Previous photograph' onClick={() => step(-1)}><ChevronLeft size={25} /></button> : null}
      <img key={photo.id} src={photo.src} alt={photo.alt} className={loaded ? 'is-loaded' : ''} onLoad={() => setLoaded(true)} onError={() => setLoaded(true)} draggable={false} />
      {photos.length > 1 ? <button type='button' className='viewer-next' aria-label='Next photograph' onClick={() => step(1)}><ChevronRight size={25} /></button> : null}
    </div>
    <div className='viewer-details'><div><h2>{photo.title}</h2><p>{collection}{photo.year && <> <i>/</i> {photo.year}</>}</p></div><span>House of Fatoba</span></div>
    {photos.length > 1 ? <nav className='viewer-filmstrip' aria-label='Photographs in this collection'>{photos.map((item, i) => <button type='button' key={item.id} aria-label={`View ${item.title}`} aria-current={i === index ? 'true' : undefined} onClick={() => onChange(i)}><img src={item.src} alt='' loading='lazy' /></button>)}</nav> : <p className='viewer-single'>A frame from the {collection} collection.</p>}
    <p className='sr-only' aria-live='polite'>{photo.title}, photograph {index + 1} of {photos.length}</p>
  </div>, document.body);
}
