import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { navigateToSection } from './page-motion';

export default function BackToTop({ ready }: { ready: boolean }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ready) return;
    let frame = 0;
    const update = () => { frame = 0; setVisible(window.scrollY > Math.max(400, innerHeight * .65)); };
    const wake = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [ready]);

  return ready && visible ? <button className='hof-back-to-top' type='button' aria-label='Back to top' title='Back to top' onClick={() => navigateToSection('#home')}><ArrowUp size={20} /><span>Top</span></button> : null;
}
