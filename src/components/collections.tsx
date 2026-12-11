import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Images } from 'lucide-react';
import GlassFolder from './ui/glass-folder-cards';
import { RevealHeading } from './page-motion';
import { galleries } from '../data/galleries.js';
import { useSiteTheme } from '../lib/site-theme';

function CollectionCard({ gallery, onPhoto, onView }: { gallery: typeof galleries[number]; onPhoto: (id: string, index: number) => void; onView: (id: string) => void }) {
  const theme = useSiteTheme();
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(280);
  const photos = gallery.photos.filter(photo => !('placeholder' in photo && photo.placeholder));
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.min(340, entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div className='collection-card' ref={host}>
    <GlassFolder label={gallery.name} meta={`${photos.length} ${photos.length === 1 ? 'photograph' : 'photographs'}`} image={gallery.cover} files={photos.map(photo => ({ name: photo.title, meta: photo.year, image: photo.src, alt: photo.alt }))} tone={theme} width={width} appear={false} action='more' menu={[{ label: 'View collection', onSelect: () => onView(gallery.id) }]} onFileSelect={(_file, i) => onPhoto(gallery.id, i)} />
    <div className='collection-card-caption'><div><p>{gallery.tagline}</p><span>{photos.length === 1 ? 'One selected frame' : `${photos.length} selected frames`}</span></div><button type='button' aria-label={`View ${gallery.name} collection`} onClick={() => onView(gallery.id)}><ArrowUpRight size={19} /></button></div>
  </div>;
}
export default function Collections({ onPhoto }: { onPhoto: (id: string, index: number) => void }) {
  return <div className='collection-section' id='collections'>
    <div className='collection-heading'><p className='section-kicker' data-reveal><span />THE COLLECTIONS</p><RevealHeading as='h3' lines={['Open a folder.']} /><p data-reveal>Portraits, celebrations, and stories. Open a folder to find the frames inside.</p></div>
    <div className='folder-grid' data-reveal-group>{galleries.map(gallery => <CollectionCard key={gallery.id} gallery={gallery} onPhoto={onPhoto} onView={id => onPhoto(id, 0)} />)}</div>
    <div className='collections-bottom'><p><Images size={15} /> Tap a folder to explore. Select a photograph to see it in full.</p><a className='instagram-more' href='https://www.instagram.com/_syb_photography' target='_blank' rel='noreferrer'>More on Instagram<ArrowUpRight size={15} /></a></div>
  </div>;
}
