import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { CatPhoto, Icon, Paw } from '../components/Art.jsx';
import CatChips from '../components/CatChips.jsx';
import { catPhoto } from '../images.js';
import { getCat } from '../data.js';

// Per-cat photo tuning: x = left/right, y = up/down, cat = zoom (1 = normal).
// Only list cats that need a fix. Cats not listed use the defaults.
const PHOTO = {
  mochi: { x: '0%', y: '12%', cat: 1 },
  luna: { x: '0%', y: '30%', cat: 1.5 },
  oreo: { x: '0%', y: '34%', cat: 1.5 },
  bella: { x: '0%', y: '0%', cat: 1 },
  nala: { x: '0%', y: '0%', cat: 1 },
  tiger: { x: '-30%', y: '34%', cat: 1.5, mx: '-12%', my: '34%', mcat: 1.5 },
  pepper: { x: '0%', y: '0%', cat: 1 },
  mimi: { x: '0%', y: '0%', cat: 1 },
  ash: { x: '0%', y: '0%', cat: 1 },
  biscuit: { x: '26%', y: '34%', cat: 1.5, mx: '6%', my: '34%', mcat: 1.5 },
  felix: { x: '0%', y: '0%', cat: 1 },
  snowball: { x: '0%', y: '0%', cat: .85 },
  zeus: { x: '0%', y: '0%', cat: 1 },
  daisy: { x: '0%', y: '12%', cat: 1 },
  milo: { x: '0%', y: '0%', cat: 1 },
  princess: { x: '0%', y: '0%', cat: 1 },
  shadow: { x: '0%', y: '0%', cat: 1 },
  misty: { x: '0%', y: '0%', cat: 1 },
  rusty: { x: '30%', y: '36%', cat: 1.5, mx: '12%', my: '36%', mcat: 1.5 },
  bean: { x: '0%', y: '0%', cat: 1 },
  cookie: { x: '0%', y: '0%', cat: 1 },
  smokey: { x: '0%', y: '0%', cat: 1 },
  lucky: { x: '0%', y: '0%', cat: 1 },
  hussy: { x: '0%', y: '0%', cat: 1 },
  'asteroid-destroyer': { x: '0%', y: '0%', cat: 1 },
  chip: { x: '0%', y: '12%', cat: 1 },
  gaston: { x: '0%', y: '0%', cat: 1 },
  ben: { x: '0%', y: '0%', cat: 1 },
  brutus: { x: '0%', y: '0%', cat: 1 },
  chonky: { x: '0%', y: '0%', cat: 1 },
  'dryer-lint': { x: '0%', y: '12%', cat: 1 },
  ow: { x: '36%', y: '12%', cat: 1, mx: '24%', my: '12%', mcat: 1 },
  'wally-bayola': { x: '0%', y: '0%', cat: 1 },
  meowlody: { x: '0%', y: '0%', cat: 1 },
  purrsephone: { x: '0%', y: '12%', cat: 1, mx: '6%', my: '12%', mcat: 1 },
  job: { x: '0%', y: '0%', cat: 1 },
  'mimi-2': { x: '0%', y: '0%', cat: 1 },
};

export default function CatProfile() {
  const { id } = useParams();
  const nav = useNavigate();
  const { isBookmarked, toggleBookmark } = useApp();
  const [pop, setPop] = useState(false);
  const [shots, setShots] = useState([1]); // photo numbers that exist
  const [cur, setCur] = useState(0);
  const cat = getCat(id);

  // Extra gallery photos: public/images/cats/<id>_2.png, _3, _4 (dots show only for files that exist)
  useEffect(() => {
    setShots([1]); setCur(0);
    let live = true;
    [2, 3, 4].forEach((n) => {
      const im = new Image();
      im.onload = () => live && setShots((s) => (s.includes(n) ? s : [...s, n].sort()));
      im.src = catPhoto(id, n);
    });
    return () => { live = false; };
  }, [id]);

  if (!cat) return <section className="page-head"><h1 className="blue">Cat not found</h1><Link to="/adoption" className="btn btn--green">Back to feed</Link></section>;
  const on = isBookmarked(cat.id);
  const t = PHOTO[cat.id] || {};

  return (
      <article className="profile" data-accent="green" style={{ '--x': t.x, '--y': t.y, '--cat': t.cat, '--mx': t.mx, '--my': t.my, '--mcat': t.mcat }}>
        <button className="round round--blue back" aria-label="Back to feed" onClick={() => nav('/adoption')}><Icon name="left" /></button>
      <CatPhoto cat={cat} n={shots[cur]} className="profile__photo">
        {shots.length > 1 && (
          <div className="photo-dots">
            {shots.map((n, i) => <button key={n} className={i === cur ? 'on' : ''} aria-label={`Photo ${i + 1}`} onClick={() => setCur(i)} />)}
          </div>
        )}
      </CatPhoto>
      <div className="profile__title">
        <h1>{cat.name}</h1>
        <button className={`bm bm--lg ${on ? 'on' : ''} ${pop ? 'pop' : ''}`} aria-pressed={on} aria-label={on ? 'Remove bookmark' : 'Add bookmark'}
          onClick={() => { toggleBookmark(cat.id); setPop(true); setTimeout(() => setPop(false), 400); }}><Icon name="bookmarkHeart" size={44} /></button>
      </div>
      <p className="profile__sub">{cat.breed} <span>●</span> {cat.color}</p>
      <CatChips cat={cat} />
      <div className="profile__shelter">
        <div><h2><Icon name="home" size={24} /> Shelter</h2><p>{cat.shelter}</p></div>
        <Link to="/shelter" className="btn btn--green btn--sm">View Shelter</Link>
      </div>
      <h2 className="profile__h"><Paw size={28} color="var(--text)" /> Description</h2>
      {/* EDIT DESCRIPTION: change each cat's text in src/catDescriptions.js */}
      <p className="profile__desc">{cat.description}</p>
      <div className="profile__cta">
        <button className="btn btn--green" onClick={() => toggleBookmark(cat.id)}><Icon name={on ? 'bookmark' : 'bookmarkO'} size={14} /> {on ? 'Bookmarked' : <><span className="hide-sm">Add to bookmarks</span><span className="show-sm">Bookmark</span></>}</button>
        <Link to={`/adoption/${cat.id}/apply`} className="btn btn--green">Adopt me!</Link>
      </div>
    </article>
  );
}
