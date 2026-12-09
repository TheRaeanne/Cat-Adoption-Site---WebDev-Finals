import { Img, Mascot } from '../components/Art.jsx';
import { IMG } from '../images.js';

const INTRO = [
  'Pawsitively yours is a dedicated team of animal advocates, designers, and developers united by a simple belief; every rescue cat deserves a loving home, and finding that companion should be a warm, transparent, and stress-free experience. Rather than operating as a single physical shelter, we serve as a centralized digital bridge connecting everyday cat lovers with trusted, vetted animal shelters and rescue groups.',
];
const TEAM = [
  ['Raeanne Alexa Ravida', 'Front End Dev and Designer'], ['Charlotte Arriane De Vera', 'Front End Dev and Designer'],
  ['Hailey Jade Cristobal', 'Back End Dev'], ['Yumee Lena Mauring', 'Back End Dev'], ['Gene Lae Angella Bravo', 'Tech Documentation and QA'],
];


export default function About() {
  return (
    <div data-accent="orange">
      <section className="about-hero">
        <h1>PAWSITIVELY <i>Yours!</i></h1>
        {/* IMAGE: IMG.mascot.about */}
        <Mascot className="peek" src={IMG.mascot.about} />
        <div className="red-card">
          <h2>Who are we and What do we do?</h2>
          <p>{INTRO}</p>
          <div className="paw-dots">{[0, 1, 2].map((i) => <Mascot key={i} src={IMG.paw} />)}</div>
        </div>
      </section>

      <section className="section about-connect">
        <h2 className="title orange">Connecting you to your <i>paw-rtner!</i></h2>
        <div className="about-connect__row">
          {/* IMAGE: IMG.aboutPhoto */}
          <div className="photo-box"><Img src={IMG.aboutPhoto} className="fill" fallback={<Mascot />} /></div>
          <div>
            <p>We bring multiple animal shelters together on one easy-to-navigate platform so you don't have to search across scattered pages or wonder where to begin. On our site, you can:</p>
            <ul className="paw-list">
              <li><Mascot src={IMG.mascot.success} /><span><b>Browse Verified Cat Profiles:</b> Explore detailed listings featuring each cat's personality, care needs, and living preferences.</span></li>
              <li><Mascot src={IMG.mascot.success} /><span><b>Connect Directly with Shelters:</b> Reach out to partner rescues seamlessly to ask questions, submit adoption inquiries, and schedule meet-and-greets.</span></li>
              <li><Mascot src={IMG.mascot.success} /><span><b>Adopt with Confidence:</b> Follow clear, step-by-step guidance designed to support both first-time adopters and experienced cat parents from initial inquiry to bringing their new fur baby home.</span></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="pill-title">Our Vision, Mission, and Goal</h2>
        <div className="vmg">
          {[['Vision', 'A community where every rescue cat has a safe, loving forever home, and adopting a pet is the most trusted, accessible, and joyful choice for every household.'],
            ['Mission', 'To simplify and humanize cat adoption by uniting partner shelters on a single transparent platform—empowering adopters to find their ideal feline match while giving local rescues greater visibility and support.'],
            ['Goal', 'To unite trusted animal shelters on one accessible platform that empowers adopters to find compatible feline companions and helps every rescue cat, especially overlooked ones, to find a loving forever home faster.']]
            .map(([t, d]) => <article key={t} className="vmg__card hover-lift"><Mascot className="vmg__paw" src={IMG.mascot.success} /><h3>{t}</h3><p>{d}</p></article>)}
        </div>
      </section>

      <section className="section">
        <h2 className="title red">The Ladies behind the Idea</h2>
        <div className="team">
          {TEAM.map(([n, r], i) => (
            <figure key={n} className="team__member hover-lift">
              {/* IMAGE: IMG.team[i] (same order as TEAM above) */}
              <div className="team__photo"><Img src={IMG.team[i]} alt={n} className="fill" /></div>
              <figcaption><b>{n}</b><small>{r}</small></figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
