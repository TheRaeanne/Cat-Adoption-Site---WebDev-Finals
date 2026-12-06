import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { CatPhoto, Icon, Mascot } from '../components/Art.jsx';
import { CATS, PARTNERS, REVIEWS, getCat } from '../data.js';

const FEATURED = ['snowball', 'chip', 'oreo', 'zeus', 'ow', 'mimi'].map(getCat);

export default function Home() {
  const { user } = useApp();
  const [page, setPage] = useState(0); // carousel: 0 or 1

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="hero__text">
          <h1>Adopt<br />Happiness</h1>
          <p>Give a little love, gain a lifetime of happiness. Find your purr-fect companion through trusted animal shelters across Metro Manila. Every adoption opens a door to a loving home, a brighter future, and a bond that lasts a lifetime.</p>
          <div className="stats">
            <div><b>40+</b><span>Cats ready for adoption.</span></div>
            <div><b>90+</b><span>Cats already adopted.</span></div>
            <div><b>160+</b><span>Cats rescued.</span></div>
          </div>
          <div className="hero__cta">
            <Link to="/account" className="btn btn--orange">{user ? `Welcome, ${user.name.split(' ')[0]}!` : 'Register and make an account!'}</Link>
            <Link to="/about" className="btn btn--red">Get to know us!</Link>
          </div>
        </div>
        {/* TODO(art): hero mascot artwork */}
        <Mascot className="hero__art" />
      </section>

      {/* Trusted paw-rtners (marquee) */}
      <section className="band" aria-label="Trusted partners">
        <h2>TRUSTED PAW-RTNERS</h2>
        <div className="marquee"><div className="marquee__track">
          {[...PARTNERS, ...PARTNERS].map((p, i) => <Link to="/shelter" key={i} className="chip-link"><span className="dot" />{p.name}</Link>)}
        </div></div>
      </section>

      {/* How this works */}
      <section className="section">
        <h2 className="title">How This Works</h2>
        <p className="sub">Divided into three easy steps!</p>
        <div className="steps">
          {[['Browse', 'Find your purr-fect companion! Explore quiet to playful cats from trusted adoption centers across Metro Manila. Your perfect companion might just be a click away.'],
            ['Connect', "Found a kitty that stole your heart? Fill out the adoption application and connect directly with their shelter. It's time to say hello and see if you're meant to be!"],
            ['Adopt', 'Ready to make it official? Once your application is approved, get ready to welcome your new furry family member home. More purrs, more cuddles, and a whole lot of love await!']]
            .map(([t, d]) => <article key={t} className="step"><h3>{t}</h3><p>{d}</p></article>)}
        </div>
        <Link to="/guide" className="btn btn--green center">Learn More</Link>
      </section>

      {/* Find your purr-rtner carousel */}
      <section className="section panel">
        <h2 className="title">Find Your Purr-rtner</h2>
        <p className="sub">They all wish a forever home</p>
        <div className="carousel">
          <button className="round round--blue" aria-label="Previous" disabled={page === 0} onClick={() => setPage(0)}><Icon name="left" /></button>
          <div className="carousel__row">
            {FEATURED.slice(page * 3, page * 3 + 3).map((c) => (
              <Link to={`/adoption/${c.id}`} key={c.id} className="mini-card hover-lift">
                <CatPhoto cat={c} />
                <h3>{c.name}</h3><small>{c.breed}</small>
                <p>{c.name} is {c.temperament.toLowerCase()} and looking for a forever home.</p>
                <div className="tags"><span className="tag tag--blue">{c.sex}</span><span className="tag tag--blue">{Math.round(c.ageMonths / 12) || '<1'} yr old</span></div>
              </Link>
            ))}
          </div>
          <button className="round round--blue" aria-label="Next" disabled={page === 1} onClick={() => setPage(1)}><Icon name="right" /></button>
        </div>
        <div className="dots">{[0, 1].map((i) => <button key={i} aria-label={`Page ${i + 1}`} className={page === i ? 'on' : ''} onClick={() => setPage(i)} />)}</div>
        <Link to="/adoption" className="btn btn--green center">Explore More</Link>
      </section>

      {/* Reviews (marquee) */}
      <section className="section">
        <h2 className="title">What Pawparents Say</h2>
        <p className="sub plain">Hear it straight from our happy pawrents who found their purr-fect companions through us</p>
        <div className="marquee marquee--slow"><div className="marquee__track">
          {[...REVIEWS, ...REVIEWS].map((r, i) => (
            <figure key={i} className="review hover-lift">
              <div className="stars" aria-label="5 stars">★★★★★</div>
              <blockquote>{r.t}</blockquote>
              <figcaption><span className="avatar">{r.n[0]}</span>{r.n}</figcaption>
            </figure>
          ))}
        </div></div>
      </section>
    </>
  );
}
