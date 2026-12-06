import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { CatPhoto, Icon, Paw } from '../components/Art.jsx';
import { SHELTERS, ageLabel, getCat } from '../data.js';

export default function CatProfile() {
  const { id } = useParams();
  const nav = useNavigate();
  const { isBookmarked, toggleBookmark } = useApp();
  const [pop, setPop] = useState(false);
  const cat = getCat(id);
  if (!cat) return <section className="page-head"><h1 className="blue">Cat not found</h1><Link to="/adoption" className="btn btn--green">Back to feed</Link></section>;
  const on = isBookmarked(cat.id);

  return (
    <article className="profile" data-accent="green">
      <button className="round round--blue back" aria-label="Back to feed" onClick={() => nav('/adoption')}><Icon name="left" /></button>
      <CatPhoto cat={cat} className="profile__photo" />
      <div className="profile__title">
        <h1>{cat.name}</h1>
        <button className={`bm bm--lg ${on ? 'on' : ''} ${pop ? 'pop' : ''}`} aria-pressed={on} aria-label={on ? 'Remove bookmark' : 'Add bookmark'}
          onClick={() => { toggleBookmark(cat.id); setPop(true); setTimeout(() => setPop(false), 400); }}><Icon name="bookmark" size={30} /></button>
      </div>
      <p className="serif muted">{cat.breed} &nbsp;•&nbsp; {cat.color}</p>
      <div className="tags tags--lg">
        <span className="tag tag--outline-red">{ageLabel(cat.ageMonths)}</span>
        <span className="tag tag--outline-orange">{cat.sex}</span>
        <span className="tag tag--outline-orange">{cat.vaccinated ? 'Vaccinated' : 'Not Vaccinated'}</span>
        <span className="tag tag--outline-red">{cat.neutered ? 'Neutered' : 'Not Neutered'}</span>
      </div>
      <div className="profile__shelter">
        <div><b><Paw size={14} /> Shelter</b><p>{cat.shelter}</p></div>
        <Link to="/shelter" className="btn btn--green btn--sm">View Shelter</Link>
      </div>
      <h2 className="profile__h"><Paw size={18} /> Description</h2>
      <p className="profile__desc">{cat.description}</p>
      <div className="profile__cta">
        <button className="btn btn--green" onClick={() => toggleBookmark(cat.id)}><Icon name={on ? 'bookmark' : 'bookmarkO'} size={14} /> {on ? 'Bookmarked' : 'Add to bookmarks'}</button>
        <Link to={`/adoption/${cat.id}/apply`} className="btn btn--green">Adopt me!</Link>
      </div>
    </article>
  );
}
