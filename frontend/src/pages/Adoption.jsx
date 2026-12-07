import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { CatPhoto, Icon } from '../components/Art.jsx';
import { CATS, ageGroup, ageLabel } from '../data.js';

const uniq = (arr) => [...new Set(arr)].sort();
const FILTERS = {
  breed: { label: 'Breed', opts: uniq(CATS.map((c) => c.breed)), test: (c, v) => c.breed === v },
  color: { label: 'Color', opts: uniq(CATS.map((c) => c.color)), test: (c, v) => c.color === v },
  age: { label: 'Age', opts: ['Kitten (under 1 yr)', 'Young (1-3 yrs)', 'Adult (3+ yrs)'], test: (c, v) => ageGroup(c.ageMonths) === v },
  gender: { label: 'Gender', opts: ['Female', 'Male'], test: (c, v) => c.sex === v },
  medical: { label: 'Medical Record', opts: ['Vaccinated', 'Neutered', 'Not Neutered'], test: (c, v) => (v === 'Vaccinated' ? c.vaccinated : v === 'Neutered' ? c.neutered : !c.neutered) },
  temperament: { label: 'Temperament', opts: ['Playful', 'Calm', 'Affectionate', 'Curious', 'Independent'], test: (c, v) => c.temperament === v },
};

export default function Adoption() {
  const { isBookmarked, toggleBookmark } = useApp();
  const [panel, setPanel] = useState(false);      // filter panel open
  const [openKey, setOpenKey] = useState(null);   // which filter dropdown is open
  const [sel, setSel] = useState({});             // { gender: 'Female' }
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState('Quezon City');

  const list = useMemo(() => CATS.filter((c) =>
    Object.entries(sel).every(([k, v]) => FILTERS[k].test(c, v)) &&
    (!q || [c.name, c.breed, c.color, c.shelter, c.temperament].join(' ').toLowerCase().includes(q.toLowerCase()))
  ), [sel, q]);

  const pick = (k, v) => { setSel((s) => ({ ...s, [k]: v })); setOpenKey(null); };

  return (
    <div data-accent="green">
      <section className="page-head">
        <h1 className="blue">Feline feed</h1>
        <p className="serif">Search for your purr-tner</p>
        <p className="small">Meet adorable cats from various accredited and trusted shelters around you! All in one place and ready for their forever home!</p>
      </section>

      <div className="searchbar">
        <div className="searchbar__f">
          <label>Filter Search</label>
          <button className="filter-btn" aria-expanded={panel} onClick={() => { setPanel(!panel); setOpenKey(null); }}>
            <Icon name="menu" size={16} /><Icon name="chevron" size={14} />{Object.keys(sel).length > 0 && <em>{Object.keys(sel).length}</em>}
          </button>
        </div>
        <div className="searchbar__f"><label><Icon name="pin" size={12} /> Location</label><input value={loc} onChange={(e) => setLoc(e.target.value)} aria-label="Location" /></div>
        <div className="searchbar__q"><Icon name="search" size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Browse for cats, enter a keyword!" aria-label="Search cats" /></div>

        {panel && (
          <div className="filter-panel">
            <div className="filter-panel__top"><b>Search by Filter</b><button onClick={() => { setSel({}); setOpenKey(null); }}>Clear all <Icon name="trash" size={12} /></button></div>
            {Object.entries(FILTERS).map(([k, f]) => (
              <div key={k} className="fsel">
                <button className={`fsel__btn ${sel[k] ? 'set' : ''} ${openKey === k ? 'open' : ''}`} aria-expanded={openKey === k} onClick={() => setOpenKey(openKey === k ? null : k)}>
                  <span>{sel[k] || f.label}</span><Icon name="chevron" size={14} />
                </button>
                {openKey === k && (
                  <ul className="fsel__opts">
                    {f.opts.map((o) => <li key={o}><button className={sel[k] === o ? 'on' : ''} onClick={() => pick(k, o)}>{o}</button></li>)}
                    {sel[k] && <li><button onClick={() => { const { [k]: _, ...rest } = sel; setSel(rest); setOpenKey(null); }}>Any</button></li>}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <section className="feed" aria-live="polite">
        {list.length === 0 && <p className="empty">No cats match these filters. Try clearing a filter.</p>}
        {list.map((c) => (
          <article key={c.id} className="cat-card hover-lift">
            <Link to={`/adoption/${c.id}`} aria-label={`View ${c.name}'s profile`}><CatPhoto cat={c} /></Link>
            <div className="cat-card__head">
              <h3>{c.name}</h3>
              <button className={`bm ${isBookmarked(c.id) ? 'on' : ''}`} aria-pressed={isBookmarked(c.id)} aria-label={`Bookmark ${c.name}`} onClick={() => toggleBookmark(c.id)}><Icon name="bookmark" size={16} /></button>
            </div>
            <small>{c.breed}</small>
            <div className="tags">
              <span className="tag tag--peach">{c.sex}</span><span className="tag tag--blue">{ageLabel(c.ageMonths)}</span>
              {c.vaccinated && <span className="tag tag--orange">Vaccinated</span>}
              <span className={`tag ${c.neutered ? 'tag--red' : 'tag--gray'}`}>{c.neutered ? 'Neutered' : 'Not Neutered'}</span>
            </div>
            <Link to={`/adoption/${c.id}`} className="btn btn--green btn--sm">View profile</Link>
          </article>
        ))}
      </section>
    </div>
  );
}
