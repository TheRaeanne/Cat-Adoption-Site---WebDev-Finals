import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getFaqs } from '../api.js';
import { Icon, Mascot, Paw } from '../components/Art.jsx';
import { IMG } from '../images.js';
import { FAQS } from '../data.js';

const PAWS = ['var(--blue)', 'var(--orange)', 'var(--green)', '#F6E3C8', 'var(--red)', 'var(--text)', 'var(--blue)', 'var(--orange)', 'var(--green)', '#F8D3CB', 'var(--blue)'];

function normalizeFaq(item) {
  if (Array.isArray(item)) return [item[0], item[1]];
  return [
    item.question ?? item.q ?? item.title ?? '',
    item.answer ?? item.a ?? item.body ?? item.description ?? '',
  ];
}

export default function Guide() {
  const [open, setOpen] = useState(0);
  const [faqs, setFaqs] = useState(() => FAQS.map(normalizeFaq));

  useEffect(() => {
    let active = true;
    getFaqs()
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.faqs;
        if (Array.isArray(list) && list.length > 0) {
          setFaqs(list.map(normalizeFaq));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div data-accent="blue" className="tuck">
      <section className="page-head page-head--xl">
        <h1 className="blue">Need some <i>Help?</i></h1>
        <p className="sans-italic lead">Let us show you how Pawsitively Yours work!</p>
      </section>

      <h2 className="title blue guide-h">GUIDE</h2>
      <section className="guide">
        {[['BROWSE', 'blue', 'Find your purr-fect companion! Explore quiet to playful cats from trusted adoption centers across Metro Manila. Your perfect companion might just be a click away.'],
          ['CONNECT', 'orange', "Found a kitty that stole your heart? Fill out the adoption application and connect directly with their shelter. It's time to say hello and see if you're meant to be!"],
          ['ADOPT', 'green', 'Ready to make it official? Once your application is approved, get ready to welcome your new furry family member home. More purrs, more cuddles, and a whole lot of love await!']]
          .map(([t, c, d]) => (
            <article key={t} className={`guide__card guide__card--${c} hover-lift`}>
              <Mascot className="guide__art" src={IMG.guide[t.toLowerCase()]} />
              <h3>{t}</h3><p>{d}</p>
            </article>
          ))}
      </section>
      <div className="paw-row">{[0, 1, 2].map((i) => <Mascot key={i} src={IMG.mascot.paw} />)}</div>
      <h2 className="title blue">FAQs</h2>
      <p className="center-p">Below are some of the frequently asked questions about adoption process, credibility of the partner shelters, and many more! You can also send a question to the Dev team if you have a specific concern you wish to address via the contact page.</p>
      <section className="faq">
        {faqs.map(([q, a], i) => (
          <div key={q || i} className={`faq__item ${open === i ? 'open' : ''}`}>
            <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              <Paw size={22} color={PAWS[i % PAWS.length]} /><span>{q}</span>
              <span className="faq__toggle"><Icon name={open === i ? 'close' : 'plus'} size={16} /></span>
            </button>
            <div className="faq__a"><p>{a}</p></div>
          </div>
        ))}
      </section>
      <Link to="/contact" className="btn btn--blue center">Questions for the Devs</Link>
    </div>
  );
}
