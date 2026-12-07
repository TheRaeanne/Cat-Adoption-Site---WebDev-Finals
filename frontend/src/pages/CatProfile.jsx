import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { CatPhoto, Icon, Paw } from '../components/Art.jsx';
import CatChips from '../components/CatChips.jsx';
import { catPhoto } from '../images.js';
import { getCat } from '../data.js';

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

  return (
    <article className="profile" data-accent="green">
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
          onClick={() => { toggleBookmark(cat.id); setPop(true); setTimeout(() => setPop(false), 400); }}><Icon name="bookmarkHeart" size={56} /></button>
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
        <button className="btn btn--green" onClick={() => toggleBookmark(cat.id)}><Icon name={on ? 'bookmark' : 'bookmarkO'} size={14} /> {on ? 'Bookmarked' : 'Add to bookmarks'}</button>
        <Link to={`/adoption/${cat.id}/apply`} className="btn btn--green">Adopt me!</Link>
      </div>
    </article>
  );
}
