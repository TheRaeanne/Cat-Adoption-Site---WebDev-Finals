import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon, Img, Mascot } from '../components/Art.jsx';
import { IMG, shelterBanner, shelterLogo } from '../images.js';
import { PARTNERS } from '../data.js';
import { getShelters } from '../api.js';

const norm = (s) => String(s || '').trim().toLowerCase();

export default function Shelter() {
  const [sel, setSel] = useState(null);
  const [live, setLive] = useState(null); // rows from /api/shelters (null until loaded, or if the back end is down)

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setSel(null);
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, []);

  // Ask the back end for shelter details. If it fails, the page keeps showing the static PARTNERS list.
  useEffect(() => {
    let cancelled = false;
    getShelters()
      .then((data) => { if (!cancelled) setLive(data.shelters); })
      .catch(() => { /* back end not running: stay on static data */ });
    return () => { cancelled = true; };
  }, []);

  // Same 10 partners, same order. Partners that exist in the database get live details added;
  // the rest stay display-only. The database "city" is intentionally NOT used.
  const partners = useMemo(() => {
    if (!live) return PARTNERS;
    const byName = new Map(live.map((row) => [norm(row.name), row]));
    return PARTNERS.map((p) => {
      const row = byName.get(norm(p.name));
      if (!row) return p;
      return {
        ...p,
        address: row.address || p.address,
        url: row.facebook_url || p.url,
        email: row.email,
        phone: row.contact_number,
        available: row.available_cats,
      };
    });
  }, [live]);

  const p = sel !== null ? partners[sel] : null;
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
        {partners.map((s, i) => (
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
              {p.available !== undefined && (
                <p className="serif">
                  {p.available === 0
                    ? 'No cats available for adoption right now'
                    : `${p.available} ${p.available === 1 ? 'cat' : 'cats'} available for adoption`}
                </p>
              )}
              <ul className="modal__info">
                <li><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} {...ext}><Icon name="pin" size={18} /><span>{address}</span><Icon name="external" size={14} /></a></li>
                {p.url && <li><a href={p.url} {...ext}><Icon name="link" size={18} /><span>{p.url}</span><Icon name="external" size={14} /></a></li>}
                {p.email && <li><a href={`mailto:${p.email}`}><Icon name="mail" size={18} /><span>{p.email}</span></a></li>}
                {p.phone && <li><a href={`tel:${p.phone.replace(/[^\d+]/g, '')}`}><Icon name="phone" size={18} /><span>{p.phone}</span></a></li>}
              </ul>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}