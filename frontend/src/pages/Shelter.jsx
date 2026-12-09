import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon, Img, Mascot } from '../components/Art.jsx';
import { IMG, shelterBanner, shelterLogo } from '../images.js';
import { PARTNERS } from '../data.js';

export default function Shelter() {
  const [sel, setSel] = useState(null);
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setSel(null);
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, []);
  const p = sel !== null ? PARTNERS[sel] : null;
  const address = p ? p.address || `${p.city}, Philippines` : '';
  const ext = { target: '_blank', rel: 'noopener noreferrer' };

  return (
    <div data-accent="red" className={p ? 'is-blurred' : ''}>
      <section className="shelter-head">
        {/* IMAGE: IMG.mascot.shelter */}
        <Mascot className="peek" src={IMG.mascot.shelter} />
        <div className="shelter-head__band"><h1 className="blue">Meet Our Paw-rtners</h1><p className="serif">We partnered with dedicated shelters and rescue organizations</p></div>
      </section>

      <section className="shelters">
        {PARTNERS.map((s, i) => (
          <button key={s.name} className="shelter-card hover-lift" style={{ background: s.tint }} onClick={() => setSel(i)} aria-haspopup="dialog">
            {/* IMAGE: shelters/<key>-logo (key set in data.js PARTNERS) */}
            <span className="shelter-card__logo"><Img src={shelterLogo(s.key)} alt="" className="fill" fallback={s.short.slice(0, 2)} /></span>
            <h3>{s.name}</h3><small>{s.loc}</small><p>{s.blurb}</p>
            <span className="go"><Icon name="arrow" size={14} /></span>
          </button>
        ))}
      </section>

      {p && createPortal(
        <div className="overlay" style={{ background: 'transparent' }} onClick={() => setSel(null)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label={p.name} style={{ background: p.tint, '--tint': p.tint }} onClick={(e) => e.stopPropagation()}>
            <button className="round round--ink modal__back" aria-label="Close" onClick={() => setSel(null)}><Icon name="left" size={16} /></button>
            {/* IMAGE: shelters/<key>-banner (cover photo) + shelters/<key>-logo (icon) */}
            <div className="modal__banner"><Img src={shelterBanner(p.key)} alt="" className="fill" /></div>
            <div className="modal__body">
              <span className="shelter-card__logo modal__logo"><Img src={shelterLogo(p.key)} alt="" className="fill" fallback={p.short.slice(0, 2)} /></span>
              <h2>{p.name}</h2><small className="serif">Non-profit organization</small>
              <h4>About</h4><p>{p.about}</p>
              <ul className="modal__info">
                <li><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} {...ext}><Icon name="pin" size={18} /><span>{address}</span><Icon name="external" size={14} /></a></li>
                {p.url && <li><a href={p.url} {...ext}><Icon name="link" size={18} /><span>{p.url}</span><Icon name="external" size={14} /></a></li>}
              </ul>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}