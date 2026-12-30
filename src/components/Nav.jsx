import { mountMobileDock } from '../scripts/mobile-dock';
import { Compass, House, Images, Info, Megaphone, Mic, Users } from 'lucide-react';
import { useEffect, useRef } from 'react';


import TicketSlider from './TicketSlider';
import './Nav.css';

import { activePath, navigation } from '../data/navigation';

const mobileLinks = {
  '/': House,
  '/theme': Compass,
  '/past-speakers': Mic,
  '/team': Users,
  '/gallery': Images,
  '/campus-ambassador': Megaphone,
  '/about': Info,
};

export default function Navbar({ pathname = '/' }) {
  const active = activePath(pathname);
  const dockRef = useRef(null);
  useEffect(() => mountMobileDock(dockRef.current), []);
  return (
    <header className="ted-nav-header">
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <filter id="tedx-ink" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="1 -.92 0 0 0  0 .08 0 0 0  0 -.90 1 0 0  0 0 0 1 0" />
        </filter>
      </svg>
      <div className="ted-nav-inner">
        <a className="ted-brand" href="/" aria-label="TEDxLNMIIT home" data-glass-skip="">
          <img src="/images/logo-white2.webp" alt="TEDxLNMIIT" width="180" height="60" />
        </a>
        <nav ref={dockRef} className="ted-nav-links" aria-label="Main navigation" data-glass-host=""
          style={{ '--dock-count': navigation.length }} suppressHydrationWarning>

          <span className="dock-surface" aria-hidden="true" />
          <span className="dock-indicator" aria-hidden="true" />
          {navigation.map(({ name, href }, index) => {
            const Icon = mobileLinks[href];
            const current = active === href;
            return (
              <a key={href} className="ted-nav-link" href={href} draggable={false} data-glass-option="" suppressHydrationWarning
                data-astro-prefetch="false"
                aria-label={name} aria-current={current ? 'page' : undefined}
                style={{ '--dock-index': index }}>
                <span className="ted-nav-option-art">
                  <span className="ted-nav-desktop-label">{name}</span>
                  <span className="ted-nav-mobile-label" aria-hidden="true">
                    <Icon size={22} strokeWidth={1.85} />
                    <span className="dock-caption"><span>{href === '/past-speakers' ? 'Speakers' : name}</span></span>
                  </span>
                </span>
              </a>
            );
          })}
        </nav>
        <div className="ted-nav-actions">
          <TicketSlider />
        </div>
      </div>
    </header>
  );
}
