import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { heroArtwork } from '../data/heroArtwork';
import './LandingPage.css';

const compassImage = {
  src: heroArtwork.src,
  srcSet: heroArtwork.srcSet,
  sizes: '(max-width: 700px) 37svh, (max-width: 1150px) 46vw, 540px',
  width: heroArtwork.width,
  height: heroArtwork.height,
};

export default function LandingPage() {
  return (
    <>
      <section className="north-hero" data-north-hero aria-labelledby="north-title">
        <div className="north-layout">
          <svg className="north-sky" viewBox="-200 -200 400 400" aria-hidden="true">
            <g fill="none" strokeWidth=".75">
              <circle r="172" stroke="#ffbcc533" strokeDasharray="1 5"/>
              <path d="M-167 0a167 167 0 0 1 334 0" stroke="#ff586944"/>
              <ellipse rx="206" ry="132" transform="rotate(-32)" stroke="#ff455863"/>
              <ellipse rx="217" ry="140" transform="rotate(-32)" stroke="#ffffff1c"/>
              <path d="M0 -195V-144M-184 0h24M160 0h24M0 158v26" stroke="#ff2449"/>
            </g>
            <path fill="#ff1239" d="M0 -199L4 -173L18 -167L4 -163L0 -144L-4 -163L-18 -167L-4 -173Z"/>
            <circle cy="-167" r="3" fill="white"/>
            <circle cx="175" cy="-109" r="3" fill="#ff143e"/>
            <circle cx="-175" cy="109" r="2.5" fill="white"/>
          </svg>
          <div className="north-copy">
            <div className="north-lockup">
              <h1 id="north-title">
                <img className="north-title-north north-title-logo" src="/images/inventing-north.webp"
                alt="Inventing North" width="298" height="151"
                style={{ width: '100%', maxWidth: 'min(3.1em, 298px)', height: 'auto' }}
                fetchPriority="high" decoding="async" />
              </h1>
              <p className="north-lockup-line" aria-hidden="true">
                <span>Some follow a direction.</span>
                <span>Others invent one.</span>
              </p>
            </div>
            <div className="north-details">
              <p className="north-statement">Some follow a direction. Others invent one.</p>
              <p className="north-event"><time dateTime="2027-01-10">10 January 2027</time><span aria-hidden="true">/</span> LNMIIT, Jaipur</p>
              <div className="north-actions">
                <a className="north-tickets" href="/#ticket-prices" data-ticket-jump>Get tickets <ArrowUpRight size={18} aria-hidden="true" /></a>
                <a className="north-explore" href="/theme">Explore the theme <ArrowUpRight size={16} aria-hidden="true" /></a>
              </div>
            </div>
          </div>
          <div className="north-compass">
            <img
              className="north-art"
              {...compassImage}
              alt={heroArtwork.alt}
              fetchPriority="high"
              decoding="async"
            />
            <div className="north-pieces" aria-hidden="true">
              {['crown', 'west', 'east', 'base'].map(piece => (
                <img {...compassImage} key={piece} className={`north-piece north-piece--${piece}`}
                  alt="" decoding="async" />
              ))}
            </div>
            <svg className="north-orbit" viewBox="0 0 240 240" aria-hidden="true">
              <path className="north-orbit-axis" d="M120 4v24 M120 212v24 M4 120h24 M212 120h24" />
              <circle className="north-orbit-ticks" cx="120" cy="120" r="117" pathLength="120" />
              <circle className="north-orbit-arc" cx="120" cy="120" r="110" pathLength="1" />
              <circle className="north-orbit-lock" cx="120" cy="120" r="110" />
            </svg>
            <span className="north-bearing" aria-hidden="true" />
          </div>
          <div className="north-intro">
            <p className="north-intro-event">
              <time dateTime="2027-01-10">10 January 2027</time>
              <span>LNMIIT, Jaipur</span>
            </p>
          </div>
          <span className="north-scroll-cue" aria-hidden="true"><ArrowDown size={19} /></span>
          <canvas className="north-petals" data-north-petals aria-hidden="true" />
        </div>
      </section>
      <div className="north-course" data-north-course aria-hidden="true">
        <span className="north-course-track">
          <span className="north-course-trace" />
          <span className="north-course-marker" />
        </span>
      </div>
    </>
  );
}
