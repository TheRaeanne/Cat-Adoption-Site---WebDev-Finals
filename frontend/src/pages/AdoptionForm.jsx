import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { CatPhoto, Logo, Mascot, Paw } from '../components/Art.jsx';
import { ageLabel, getCat } from '../data.js';

const F = ({ label, name, v, set, span = '', ph, type = 'text', ro = false }) => (
  <label className={`f ${span}`}><span>{label}</span><input type={type} value={v[name] || ''} placeholder={ph} readOnly={ro} onChange={(e) => set({ ...v, [name]: e.target.value })} /></label>
);
const ADDR = ['Province/Region', 'City/Municipality', 'Postal Zip Code', 'Barangay'];

export default function AdoptionForm() {
  const { id, sent } = useParams();
  const nav = useNavigate();
  const { addAdoption } = useApp();
  const cat = getCat(id);
  const [v, setV] = useState(() => { try { return JSON.parse(localStorage.getItem(`py-draft-${id}`)) || {}; } catch { return {}; } });
  const [same, setSame] = useState(false);
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState(false);
  if (!cat) return null;

  const save = () => { localStorage.setItem(`py-draft-${id}`, JSON.stringify(v)); setMsg('Draft saved on this device.'); };
  const send = (e) => {
    e.preventDefault();
    addAdoption({ catId: cat.id, shelter: cat.shelter, status: 'Pending' });
    localStorage.removeItem(`py-draft-${id}`);
    setDone(true); window.scrollTo(0, 0);
  };

  // ===== Success screen =====
  if (done) return (
    <section className="sent" data-accent="green">
      <h1 className="green">Request Form Sent!</h1>
      {/* TODO(art): success mascot */}
      <Mascot className="peek" />
      <div className="sent__card">
        <h2 className="serif blue">Connection established!</h2>
        <p>Your request form to adopt a cat from - {cat.shelter} - has been sent to their email! Please wait for a staff from the shelter to reach out to you. It may take a couple of days to weeks, if you wish a faster and direct process of adoption, you may directly contact the shelter through the provided information!</p>
        <h3>Thank you for trusting Pawsitively Yours!</h3><Paw color="var(--blue)" />
      </div>
      <Link to="/" className="btn btn--cream">Back to homepage</Link>
    </section>
  );

  return (
    <div data-accent="green">
      <section className="page-head"><h1>Found the <i className="blue">purr-fect</i> one for you?</h1></section>
      <div className="note"><b>Note for Adopter:</b> This form is a request form. Not the actual adoption form from the shelter of your chosen cat. This request form will connect you to the shelter of the cat you wish to adopt, submitting it sends your interest in this cat to the shelter. The shelter will then review your request and a staff would reach out to you to discuss the next step, including the official adoption process and application. For more questions or inquiries, you may refer to our <Link to="/guide">Guide and FAQs</Link> page or <Link to="/contact">contact the shelter</Link>.</div>
      <h2 className="center-h">Send a request form!</h2>

      <form className="req" onSubmit={send}>
        <div className="req__logo"><Logo /></div>
        <p className="italic">Sending an adoption request for:</p>
        <div className="req__cat">
          <CatPhoto cat={cat} />
          <div>
            <h3>{cat.name} <small className="serif">{cat.breed} • {cat.color}</small></h3>
            <div className="tags"><span className="tag tag--outline-red">{ageLabel(cat.ageMonths)}</span><span className="tag tag--outline-orange">{cat.sex}</span><span className="tag tag--outline-orange">{cat.vaccinated ? 'Vaccinated' : 'Not Vaccinated'}</span><span className="tag tag--outline-red">{cat.neutered ? 'Neutered' : 'Not Neutered'}</span></div>
            <p className="shelter-line"><b>Shelter</b><br />{cat.shelter}</p>
          </div>
        </div>

        <h3 className="req__h">Adopters Personal Information</h3>
        <div className="grid g4">
          <F label="First name" name="first" v={v} set={setV} span="s1" ph="First name" />
          <F label="Middle name" name="middle" v={v} set={setV} ph="Middle name" />
          <F label="Last name" name="last" v={v} set={setV} ph="Last name" />
          <F label="Suffix" name="suffix" v={v} set={setV} ph="Suffix" />
        </div>
        <div className="grid g5">
          <F label="Age" name="age" v={v} set={setV} type="number" />
          <F label="Birthday" name="bday" v={v} set={setV} type="date" />
          <F label="Gender" name="gender" v={v} set={setV} />
          <F label="Nationality" name="nat" v={v} set={setV} />
          <F label="Civil Status" name="civil" v={v} set={setV} />
        </div>

        <h3 className="req__h left">Address Details</h3>
        <h4>Current Address</h4>
        <div className="grid g4">{ADDR.map((a) => <F key={a} label={a} name={`c-${a}`} v={v} set={setV} />)}</div>
        <F label="Street Line Address" name="c-street" v={v} set={setV} span="wide" />
        <h4>Permanent Address</h4>
        <label className="check"><input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} /> <i>Same as Current Address</i></label>
        <div className="grid g4">{ADDR.map((a) => <F key={a} label={a} name={`p-${a}`} v={same ? { [`p-${a}`]: v[`c-${a}`] } : v} set={setV} ro={same} />)}</div>
        <F label="Street Line Address" name="p-street" v={same ? { 'p-street': v['c-street'] } : v} set={setV} span="wide" ro={same} />

        <h3 className="req__h left">Contact Details</h3>
        <div className="grid g3">
          <F label="Phone Number (Main Contact)" name="ph1" v={v} set={setV} type="tel" />
          <F label="Phone Number (Second Contact)" name="ph2" v={v} set={setV} type="tel" />
          <F label="Social Link (Main) - Facebook" name="fb1" v={v} set={setV} />
          <F label="Email Address" name="email" v={v} set={setV} type="email" span="s2" />
          <F label="Social Link (Second) - Facebook" name="fb2" v={v} set={setV} />
        </div>

        <h3 className="req__h left">Other pets</h3>
        <div className="grid g3">
          <F label="Do you have any other kinds of pet/s?" name="pets" v={v} set={setV} ph="Yes / No" />
          <F label="If Yes, What kind of pet/s do you have?" name="petkinds" v={v} set={setV} span="s2" />
        </div>

        {msg && <p className="ok" role="status">{msg}</p>}
        <div className="req__btns">
          <button type="button" className="btn btn--peach" onClick={save}>Save as draft</button>
          <button type="submit" className="btn btn--green">Send to Shelter's email</button>
        </div>
      </form>
    </div>
  );
}
