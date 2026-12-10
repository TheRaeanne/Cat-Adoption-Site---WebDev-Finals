import { Fragment, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { CatPhoto, Icon, Logo, Mascot, Paw } from '../components/Art.jsx';
import CatChips from '../components/CatChips.jsx';
import { IMG } from '../images.js';
import { getCat } from '../data.js';

const F = ({ label, name, v, set, span = '', ph, type = 'text', ro = false }) => (
  <label className={`f ${span}`}><span>{label}</span><input type={type} value={v[name] || ''} placeholder={ph} readOnly={ro} onChange={(e) => set({ ...v, [name]: e.target.value })} /></label>
);
const ADDR = ['Province/Region', 'City/Municipality', 'Postal Zip Code', 'Barangay'];

export default function AdoptionForm() {
  const { id } = useParams();
  const { addAdoption } = useApp();
  const cat = getCat(id);
  const [v, setV] = useState(() => { try { return JSON.parse(localStorage.getItem(`py-draft-${id}`)) || {}; } catch { return {}; } });
  const [same, setSame] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  if (!cat) return null;

  const kinds = v.kinds || ['', '']; // "what kind of pets" inputs; + adds another
  const setKind = (i, val) => setV({ ...v, kinds: kinds.map((k, j) => (j === i ? val : k)) });
  const save = () => { localStorage.setItem(`py-draft-${id}`, JSON.stringify({ ...v, _saved: Date.now() })); setMsg('Draft saved on this device.'); };
  const send = async (e) => {
  e.preventDefault();
  setBusy(true); setErr('');
  const addr = (p) => [v[`${p}-street`], v[`${p}-Barangay`], v[`${p}-City/Municipality`], v[`${p}-Province/Region`], v[`${p}-Postal Zip Code`]].filter(Boolean).join(', ');
  const current = addr('c');
  const kindsList = kinds.filter(Boolean);
  try {
    const res = await fetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cat_id: cat.dbId, // the numeric id from the API (see below)
        full_name: [v.first, v.middle, v.last, v.suffix].filter(Boolean).join(' '),
        email: v.email,
        contact_number: v.ph1,
        address: current,
        pet_experience: v.pets ? `Other pets: ${v.pets}${kindsList.length ? ` (${kindsList.join(', ')})` : ''}` : '',
        details: {
          'Age': v.age, 'Birthday': v.bday, 'Gender': v.gender, 'Nationality': v.nat,
          'Civil status': v.civil, 'Permanent address': same ? current : addr('p'),
          'Second phone': v.ph2, 'Facebook (main)': v.fb1, 'Facebook (second)': v.fb2,
          'Has other pets': v.pets, 'Kinds of pets': kindsList,
        },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.details ? Object.values(data.details).join(' ') : data.error);
      setBusy(false);
      return;
    }
    addAdoption({ catId: cat.id, shelter: cat.shelter, status: 'Pending' });
    localStorage.removeItem(`py-draft-${id}`);
    setDone(true); window.scrollTo(0, 0);
  } catch {
    setErr('Could not reach the server. Please try again.');
  }
  setBusy(false);
};

  // ===== Success screen =====
  if (done) return (
    <section className="sent" data-accent="green">
      <h1 className="green">Request Form Sent!</h1>
      {/* IMAGE: IMG.mascot.sent */}
      <Mascot className="peek" src={IMG.mascot.sent} />
      <div className="sent__card">
        <h2 className="serif blue">Connection established!</h2>
        <p>Your request form to adopt a cat from - {cat.shelter} - has been sent to their email! Please wait for a staff from the shelter to reach out to you. It may take a couple of days to weeks, if you wish a faster and direct process of adoption, you may directly contact the shelter through the provided information!</p>
        <h3>Thank you for trusting Pawsitively Yours!</h3>
      <Mascot className="sent__paw" src={IMG.mascot.paw} />      </div>
      <Link to="/" className="btn btn--cream">Back to homepage</Link>
    </section>
  );

  return (
    <div data-accent="green">
      <section className="page-head page-head--form"><h1>Found the <i className="blue">purr-fect</i> one for you?</h1></section>
      <div className="note"><b>Note for Adopter:</b> This form is a request form. Not the actual adoption form from the shelter of your chosen cat. This request form will connect you to the shelter of the cat you wish to adopt, submitting it sends your interest in this cat to the shelter. The shelter will then review your request and a staff would reach out to you to discuss the next step, including the official adoption process and application. For more questions or inquiries, you may refer to our <Link to="/guide">Guide and FAQs</Link> page or <Link to="/contact">contact the shelter</Link>.</div>
      <h2 className="center-h blue">Send a request form!</h2>

      <form className="req" onSubmit={send}>
        <div className="req__logo"><Logo /></div>
        <p className="sans-italic">Sending an adoption request for:</p>
        <div className="req__cat">
          <CatPhoto cat={cat} />
          <div className="req__info">
            <h3>{cat.name} <small>{cat.breed} &nbsp;•&nbsp; {cat.color}</small></h3>
            <CatChips cat={cat} />
            <p className="shelter-line"><b><Icon name="home" size={14} /> Shelter</b><br /><b>{cat.shelter}</b></p>
          </div>
        </div>

        <h3 className="req__h">Adopters Personal Information</h3>
        <p className="lbl">Name</p>
        <div className="grid g-name">
          <F label="" name="first" v={v} set={setV} ph="First name" />
          <F label="" name="middle" v={v} set={setV} ph="Middle name" />
          <F label="" name="last" v={v} set={setV} ph="Last name" />
          <F label="" name="suffix" v={v} set={setV} ph="Suffix" />
        </div>
        <div className="grid g-basic">
          <F label="Age" name="age" v={v} set={setV} type="number" />
          <F label="Birthday" name="bday" v={v} set={setV} type="date" />
          <F label="Gender" name="gender" v={v} set={setV} />
          <F label="Nationality" name="nat" v={v} set={setV} />
          <F label="Civil Status" name="civil" v={v} set={setV} />
        </div>

        <h3 className="req__h left">Address Details</h3>
        <h4>Current Address</h4>
        <div className="grid g-addr">{ADDR.map((a) => <F key={a} label={a} name={`c-${a}`} v={v} set={setV} />)}</div>
        <F label="Street Line Address" name="c-street" v={v} set={setV} span="wide" />
        <h4>Permanent Address</h4>
        <label className="check"><input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} /> <i>Same as Current Address</i></label>
        <div className="grid g-addr">{ADDR.map((a) => <F key={a} label={a} name={`p-${a}`} v={same ? { [`p-${a}`]: v[`c-${a}`] } : v} set={setV} ro={same} />)}</div>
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
        <div className="pets-row">
          <label className="f f--first"><span>Do you have any other pet/s before or currently?</span>
            <select value={v.pets || ''} onChange={(e) => setV({ ...v, pets: e.target.value })}>
              <option value="">Select an answer</option>
              {['Yes', 'No', "Yes, I've had pets before", 'No, this is my first time having a pet'].map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </label>
          <div className="f"><span>If Yes, What kind of pet/s do you have?</span>
            <div className="kinds">
              {kinds.map((k, i) => (
                <span className="kind" key={i}>
                  <input aria-label={`Pet kind ${i + 1}`} value={k} onChange={(e) => setKind(i, e.target.value)} />
                  {kinds.length > 1 && <button type="button" className="plus" aria-label={`Remove pet kind ${i + 1}`} onClick={() => setV({ ...v, kinds: kinds.filter((_, j) => j !== i) })}>×</button>}
                </span>
              ))}
              <button type="button" className="plus" aria-label="Add another pet kind" onClick={() => setV({ ...v, kinds: [...kinds, ''] })}>+</button>
            </div>
          </div>
        </div>
        
        {msg && <p className="ok" role="status">{msg}</p>}
        {err && <p className="err" role="alert">{err}</p>}
        <div className="req__btns">
          <button type="button" className="btn btn--peach" onClick={save}>Save as draft</button>
          <button type="submit" className="btn btn--green">Send to Shelter's email</button>
        </div>
      </form>
    </div>
  );
}
