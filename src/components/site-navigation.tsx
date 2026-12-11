import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Activity, ArrowUpRight, Moon, Sun } from 'lucide-react';
import { setSiteTheme, useSiteTheme } from '../lib/site-theme';
import { HofLogo } from './brand-mark';
import { navigateToSection } from './page-motion';
import './site-navigation.css';
import { todayLocal } from '../lib/booking';

const LINKS = [
  { label: 'Portfolio', href: '#work' }, { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' }, { label: 'Contact', href: '#contact' },
];
const GROUPS = [
  { title: 'Portraits', items: ['Studio portraits', 'Personal branding'], href: '#collections' },
  { title: 'Editorial', items: ['Fashion stories', 'Campaigns & lookbooks'], href: '#collections' },
  { title: 'Celebrations', items: ['Weddings', 'Birthdays & milestones'], href: '#collections' },
  { title: 'The studio', items: ['About House of Fatoba', 'Plan your session'], href: '#about' },
];
function RollText({ text }: { text: string }) {
  return <span className='hof-roll'><span className='sr-only'>{text}</span><span aria-hidden>{[...text].map((char, i) => <span className='hof-roll-char' data-char={char === ' ' ? '\u00a0' : char} style={{ '--i': i } as CSSProperties} key={i}>{char === ' ' ? '\u00a0' : char}</span>)}</span></span>;
}

export default function SiteNavigation({ ready, onInquiry, formLabel, feedback }: { ready: boolean; onInquiry: (event: FormEvent<HTMLFormElement>) => void; formLabel: string; feedback?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [present, setPresent] = useState(false);
  const [theme, setTheme] = useState('light');
  const appearance = useSiteTheme();
  const [interest, setInterest] = useState('');
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) { setPresent(true); return; }
    const timer = window.setTimeout(() => setPresent(false), 600);
    return () => window.clearTimeout(timer);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    const shell = document.querySelector<HTMLElement>('.site-shell');
    const wasInert = shell?.inert;
    if (shell) shell.inert = true;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => menu.current?.querySelector<HTMLElement>('a')?.focus(), 100);
    const keys = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); return; }
      if (event.key !== 'Tab') return;
      const items = [...document.querySelectorAll<HTMLElement>('.hof-site-header a[href], .hof-site-header button'), ...Array.from(menu.current?.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea') || [])].filter(el => el.getClientRects().length > 0);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener('keydown', keys);
    return () => {
      clearTimeout(timer); window.removeEventListener('keydown', keys);
      document.body.style.overflow = previous;
      if (shell) shell.inert = wasInert || false;
      button.current?.focus({ preventScroll: true });
    };
  }, [open]);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const sections = [...document.querySelectorAll<HTMLElement>('[data-nav-theme]')];
      const active = sections.reverse().find(section => { const box = section.getBoundingClientRect(); return box.top <= 92 && box.bottom > 92; });
      setTheme(appearance === 'dark' || active?.dataset.navTheme === 'dark' ? 'dark' : 'light');
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', wake, { passive: true }); window.addEventListener('resize', wake); update();
    const themes = new MutationObserver(wake);
    themes.observe(document.querySelector('.site-shell') || document.body, { subtree: true, attributes: true, attributeFilter: ['data-nav-theme'] });
    return () => { themes.disconnect(); cancelAnimationFrame(frame); window.removeEventListener('scroll', wake); window.removeEventListener('resize', wake); };
  }, [appearance]);
  const go = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault(); setOpen(false);
    requestAnimationFrame(() => navigateToSection(href));
  };
  const groupList = (dropdown = false) => <div className={dropdown ? 'hof-mega-grid' : 'hof-menu-services'}>{GROUPS.map(group => <div key={group.title}><p className='hof-menu-label'>{group.title}</p><ul>{group.items.map((item, i) => <li key={item}><a href={group.title === 'The studio' && i === 1 ? '#contact' : group.href} onClick={event => go(event, group.title === 'The studio' && i === 1 ? '#contact' : group.href)}>{item}</a></li>)}</ul></div>)}</div>;
  return createPortal(<>
    <header className={'hof-site-header ' + (ready ? 'is-ready ' : '') + (open ? 'is-menu-open' : '')} data-theme={open ? appearance : theme} data-base-theme={theme}>
      <a className='hof-skip' href='#work' onClick={event => go(event, '#work')}>Skip to content</a>
      <div className='hof-header-inner'>
        <div className='hof-header-brand'><HofLogo href='#home' onClick={event => go(event, '#home')} /><span className='hof-header-divider' aria-hidden />
          <a href='#contact' className='hof-availability' aria-label='Available for work. Get in touch' onClick={event => go(event, '#contact')}><span className='hof-availability-circle'><Activity size={24} strokeWidth={1} /></span><span className='hof-availability-tip'><i />Available for work</span></a>
        </div>
        <nav className='hof-header-nav' aria-label='Primary'><ul>{LINKS.map(link => <li className={link.label === 'Services' ? 'hof-nav-drop' : ''} key={link.href}>
          <a href={link.href} onClick={event => go(event, link.href)}><RollText text={link.label} /></a>
          {link.label === 'Services' ? <div className='hof-mega-panel'>{groupList(true)}<a href='#services' className='hof-mega-all' onClick={event => go(event, '#services')}>All services<ArrowUpRight size={16} /></a></div> : null}
        </li>)}</ul></nav>
        <div className='hof-header-actions'><button type='button' className='hof-theme-toggle' aria-label={`Switch to ${appearance === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${appearance === 'dark' ? 'light' : 'dark'} mode`} onClick={() => setSiteTheme(appearance === 'dark' ? 'light' : 'dark')}>{appearance === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</button><a className='hof-talk-button' href='#contact' onClick={event => go(event, '#contact')}>Let's talk<span><ArrowUpRight size={19} /></span></a><button ref={button} type='button' className='hof-menu-button' aria-label={open ? 'Close menu' : 'Open menu'} aria-controls='hof-site-menu' aria-expanded={open} onClick={() => setOpen(value => !value)}><span><i /><i /></span></button></div>
      </div>
    </header>
    {present ? <div ref={menu} id='hof-site-menu' className={'hof-menu-overlay ' + (open ? 'is-open' : '')} role='dialog' aria-modal='true' aria-label='Navigation menu' aria-hidden={!open}>
      <div className='hof-menu-scroll' data-lenis-prevent>
        <div className='hof-menu-layout'>
          <nav className='hof-menu-links' aria-label='All pages'><p className='hof-menu-label'>Navigation</p><ul>{[{ label: 'Home', href: '#home' }, ...LINKS.slice(0, 3), { label: 'Collections', href: '#collections' }, LINKS[3]].map((link, i) => <li style={{ '--i': i } as CSSProperties} key={link.href}><a href={link.href} onClick={event => go(event, link.href)}><RollText text={link.label} /></a></li>)}</ul></nav>
          {groupList()}
          <div className='hof-menu-inquiry'><p className='hof-menu-label'>Let's work together</p><h2>Have a story in mind?</h2><form onSubmit={onInquiry}>
            <label className='sr-only' htmlFor='nav-name'>Your name</label><input id='nav-name' name='name' autoComplete='name' placeholder='Your name' required />
            <label className='sr-only' htmlFor='nav-email'>Email</label><input id='nav-email' name='email' type='email' autoComplete='email' placeholder='Email' required />
            <fieldset className='hof-interest'><legend>I'm interested in</legend><div>{[{value:'portrait', label:'Portraits'}, {value:'editorial', label:'Editorial'}, {value:'wedding', label:'Weddings'}, {value:'birthday', label:'Birthdays'}, {value:'other', label:'Other'}].map(option => <label key={option.value}><input className='sr-only' type='radio' name='nav-interest' value={option.value} checked={interest === option.value} onChange={() => setInterest(option.value)} required /><span>{option.label}</span></label>)}</div></fieldset>
            <select id='nav-session' className='sr-only' name='session' value={interest} onChange={event => setInterest(event.target.value)} aria-label='Session type'><option value=''>Choose a session</option><option value='portrait'>Portraits</option><option value='editorial'>Editorial</option><option value='wedding'>Weddings</option><option value='birthday'>Birthdays</option><option value='other'>Other</option></select>
            <label className='sr-only' htmlFor='nav-message'>Tell me about your idea</label><textarea id='nav-message' name='message' rows={2} placeholder='Tell me about your idea' required data-lenis-prevent />
            <div className='hof-menu-date'><label htmlFor='nav-date'>Preferred date <span>(optional)</span></label><input id='nav-date' name='date' type='date' min={todayLocal()} /></div>
            <div className='hof-menu-location'><label htmlFor='nav-location'>Shoot location</label><input id='nav-location' name='location' placeholder='City or venue' required /></div>
            <button className='hof-talk-button' type='submit'>{formLabel}<span><ArrowUpRight size={18} /></span></button><p className='hof-menu-response' role='status'>{formLabel === 'Send inquiry' ? 'Your inquiry opens in WhatsApp, ready to send.' : formLabel}</p>
            {feedback}
          </form></div>
        </div>
        <div className='hof-menu-bottom'><span>© {new Date().getFullYear()} House of Fatoba.</span><a href='mailto:contact@syb.studio'>contact@syb.studio</a><div><a href='https://www.instagram.com/_syb_photography' target='_blank' rel='noreferrer'>Instagram<ArrowUpRight size={13} /></a><a href='https://wa.me/message/C7WBEDY73CBVF1' target='_blank' rel='noreferrer'>WhatsApp<ArrowUpRight size={13} /></a></div></div>
      </div>
    </div> : null}
  </>, document.body);
}
