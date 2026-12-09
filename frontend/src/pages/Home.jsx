import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { CatPhoto, DragMarquee, Icon, Img, Mascot, PawCluster } from '../components/Art.jsx';
import { IMG, shelterLogo } from '../images.js';
import { PARTNERS, REVIEWS, getCat } from '../data.js';

// Carousel cats, their pastel tile colors and blurbs (from the design)
const FEATURED = ['snowball', 'chip', 'oreo', 'zeus', 'ow', 'mimi'].map(getCat);
const PASTEL = ['#D3E4D0', '#D9D5EE', '#EDB3C0', '#E6C9CC', '#EDE6D6', '#B3C4EE'];
const CAT_SCALE = { snowball: .85, chip: .85, oreo: .85, zeus: .65, ow: .85, mimi: .65 };
const CAT_POS = { snowball: [0, 0], chip: [0, -2], oreo: [0, -84], zeus: [0, -120], ow: [24, -64], mimi: [0, -120] };
const BLURB = {
  snowball: 'Snowball loves knocking things off tables and chasing laser dots.',
  chip: 'Chip is a calm adult who enjoys watching birds from windows.',
  oreo: 'Oreo loves climbing and exploring every corner of the house.',
  zeus: 'Zeus is large, patient, and perfect for a relaxed household.',
  ow: 'Ow is a curious explorer who investigates every new box.',
  mimi: 'A senior sweetheart looking for a peaceful forever home.',
};
const yrs = (m) => (m < 12 ? '<1 year old' : `${Math.floor(m / 12)} year${m >= 24 ? 's' : ''} old`);
const STEPS = [
  ['Browse', 'Find your purr-fect companion! Explore quiet to playful cats from trusted adoption centers across Metro Manila. Your perfect companion might just be a click away.'],
  ['Connect', "Found a kitty that stole your heart? Fill out the adoption application and connect directly with their shelter. It's time to say hello and see if you're meant to be!"],
  ['Adopt', 'Ready to make it official? Once your application is approved, get ready to welcome your new furry family member home. More purrs, more cuddles, and a whole lot of love await!'],
];

export default function Home() {
  const { user } = useApp();
    // ----- Cat carousel: scroll-snap + mouse drag -----
  const track = useRef(null);
  const drag = useRef({ down: false, x: 0, left: 0, moved: 0 });
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(2);

  const sync = () => {
    const el = track.current;
    if (!el) return;
    const n = Math.max(1, Math.round(el.scrollWidth / el.clientWidth));
    setPages(n);
    const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
    setPage(atEnd ? n - 1 : Math.round(el.scrollLeft / el.clientWidth));
  };
  useEffect(() => {
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  const goTo = (i) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' });

  const onDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return; // touch scrolls natively
    drag.current = { down: true, x: e.clientX, left: track.current.scrollLeft, moved: 0 };
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = e.clientX - d.x;
    d.moved = Math.max(d.moved, Math.abs(dx));
    if (d.moved > 6) {
      track.current.classList.add('is-drag');
      track.current.scrollLeft = d.left - dx;
    }
  };
  const onUp = () => {
    const d = drag.current;
    if (!d.down) return;
    d.down = false;
    const el = track.current;
    el.classList.remove('is-drag');
    if (d.moved > 6) {
      const snap = [...el.children].reduce((a, c) =>
        Math.abs(c.offsetLeft - el.scrollLeft) < Math.abs(a.offsetLeft - el.scrollLeft) ? c : a);
      el.scrollTo({ left: snap.offsetLeft, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Hero: text left, mascot cropped at bottom-right */}
      <section className="hero">
        <div className="hero__text">
          <h1>Adopt<br />Happiness</h1>
          <p><span>Give a little love, gain a lifetime of happiness. Find your purr-fect companion through trusted animal shelters across Metro Manila. Every adoption opens a door to a loving home, a brighter future, and a bond that lasts a lifetime.</span></p>
          <div className="stats">
            <div><b>40+</b><span>Cats ready for adoption.</span></div>
            <div><b>90+</b><span>Cats already adopted.</span></div>
            <div><b>160+</b><span>Cats rescued.</span></div>
          </div>
          <div className="hero__cta">
          <Link to="/account" className="btn btn--orange"><span>{user ? `Welcome, ${user.name.split(' ')[0]}!` : <>Register <span className="hide-sm">and make </span>an account!</>}</span></Link>            
          <Link to="/about" className="btn btn--red">Get to know us!</Link>
          </div>
        </div>
        {/* IMAGE: SVG.mascot.hero */}
        <Mascot className="hero__art" src={IMG.mascot.hero} />
        <Mascot className="hero__art hero__art--m" src={IMG.mascot.about} />  
      </section>

      {/* Trusted paw-rtners (marquee) */}
      <section className="band reveal" aria-label="Trusted partners">        
        <h2>TRUSTED PAW-RTNERS</h2>
        <DragMarquee speed={45}>
          {PARTNERS.map((p) => (
            <Link to="/shelter" key={p.key} className="chip-link">
              <span className="chip-logo"><Img src={shelterLogo(p.key)} alt="" className="fill" /></span>{p.name}
            </Link>
          ))}
        </DragMarquee>
      </section>

      {/* How this works */}
      <section className="section">
        <div className="reveal">
          <h2 className="title">How This Works</h2>
          <p className="sub">Divided into three easy steps!</p>
        </div>
        <div className="steps">
          {STEPS.map(([t, d], i) => (
            <Fragment key={t}>
              <div className="reveal" style={{ '--d': `${i * 140}ms` }}>
                <article className="step"><h3>{t}</h3><p>{d}</p></article>
              </div>
              {i < 2 && <PawCluster />}
            </Fragment>
          ))}
        </div>
        <div className="reveal"><Link to="/guide" className="btn btn--green center">Learn More</Link></div>
      </section>

      {/* Find your purr-rtner carousel */}
      <section className="section panel reveal">
        <h2 className="title">Find Your Purr-rtner</h2>
        <p className="sub">They all wish a forever home</p>
        <div className="carousel">
          <button className="round round--blue" aria-label="Previous" disabled={page === 0} onClick={() => goTo(page - 1)}><Icon name="left" /></button>
          <div
            className="carousel__row"
            ref={track}
            onScroll={sync}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={onUp}
            onClickCapture={(e) => { if (drag.current.moved > 6) { e.preventDefault(); e.stopPropagation(); } }}
            onDragStart={(e) => e.preventDefault()}
          >
            {FEATURED.map((c, i) => (
              <Link to={`/adoption/${c.id}`} key={c.id}   
              style={{
                '--cat': CAT_SCALE[c.id] ?? 1,
                '--x': `${CAT_POS[c.id]?.[0] ?? 0}px`,
                '--y': `${CAT_POS[c.id]?.[1] ?? 0}px`,
              }} 
              className="mini-card hover-lift">
                <CatPhoto cat={{ ...c, bg: PASTEL[i] }} />
                <h3>{c.name}</h3><small>{c.breed}</small>
                <p>{BLURB[c.id]}</p>
                <div className="tags"><span className="tag tag--blue-light">{c.sex}</span><span className="tag tag--blue">{yrs(c.ageMonths)}</span></div>
              </Link>
            ))}
          </div>
          <button className="round round--blue" aria-label="Next" disabled={page >= pages - 1} onClick={() => goTo(page + 1)}><Icon name="right" /></button>
        </div>
        <div className="dots">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} aria-label={`Page ${i + 1}`} className={page === i ? 'on' : ''} onClick={() => goTo(i)} />
          ))}
        </div>
        <Link to="/adoption" className="btn btn--green center">Explore More</Link>
      </section>

      {/* Reviews (full-width marquee) */}
      <section className="section">
        <div className="reveal">
          <h2 className="title">What Pawparents Say</h2>
          <p className="sub plain">Hear it straight from our happy pawrents who found their purr-fect companions through us</p>
        </div>
          <DragMarquee className="bleed" speed={30}>
            {REVIEWS.map((r, i) => (
              <figure key={i} className="review hover-lift">
                <div className="stars" aria-label="5 stars">★★★★★</div>
                <blockquote>“{r.t}”</blockquote>
                <figcaption><span className="avatar">{r.n[0]}</span>{r.n}</figcaption>
              </figure>
            ))}
          </DragMarquee>
        </section>
    </>
  );
}
