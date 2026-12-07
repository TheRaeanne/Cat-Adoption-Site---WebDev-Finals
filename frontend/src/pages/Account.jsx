import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { CatPhoto, Icon, Img, Mascot, Paw } from '../components/Art.jsx';
import { IMG } from '../images.js';
import { getCat, ageLabel } from '../data.js';

// ===== Sign up / Log in =====
function Auth() {
  const { signIn } = useApp();
  const [mode, setMode] = useState('up');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [phone, setPhone] = useState(false);
  const strength = pw.length > 11 && /[A-Z]/.test(pw) && /[0-9]/.test(pw) ? 'Strong' : pw.length > 7 ? 'Medium' : 'Weak';
  const up = mode === 'up';

  return (
    <div data-accent="orange">
      <section className="page-head"><h1>Join us and find your <i className="blue">purr-tner!</i></h1></section>
      <form className="auth" onSubmit={(e) => { e.preventDefault(); signIn(); }}>
        {/* IMAGE: IMG.mascot.auth */}
        <Mascot className="auth__cat" src={IMG.mascot.auth} />
        <div className="auth__title">
          <h2>{up ? <>Sign up to Pawsitively <i>Yours</i></> : <>Log In to Pawsitively <i>Yours</i></>}</h2>
          <p>{up ? 'Already have an account?' : "Don't have an account?"} <button type="button" className="link" onClick={() => setMode(up ? 'in' : 'up')}>{up ? 'Login' : 'Sign up'}</button></p>
          <p className="muted">Or</p>
          <button type="button" className="btn btn--white" onClick={signIn}><b>G</b> Sign in using your google account</button>
        </div>
        <div className="auth__fields">
          {up && <><label>Full Name<input placeholder="Ex. Juan P. Dela Cruz Jr." required /></label>
            <label>{phone ? 'Phone' : 'Email'}<input type={phone ? 'tel' : 'email'} placeholder={phone ? '09XX XXX XXXX' : 'Ex. juanpdelacruzjr1@gmail.com'} required /></label></>}
          {!up && <label>User Id<input placeholder="Ex. A233" required /></label>}
          <label>Password
            <span className="pw"><input type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} required minLength={up ? 8 : 1} />
              <button type="button" className="link" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></span>
          </label>
          {up && <>
            <div className={`meter meter--${strength}`}><i /><small>{strength} Password</small></div>
            <small className="muted">Minimum of 8 characters · at least 1 uppercase · at least 1 number · at least 1 special character</small>
            <label>Confirm password<input type="password" required /></label>
            <label className="check"><input type="checkbox" required /> I have read and agree with the terms and services of the website</label>
          </>}
          <div className="auth__btns">
            {up && <button type="button" className="btn btn--white btn--sm" onClick={() => setPhone(!phone)}>{phone ? 'Use email instead' : 'Use phone number instead'}</button>}
            <button className="btn btn--green btn--sm" type="submit">{up ? 'Sign Up' : 'Log in'}</button>
          </div>
          {!up && <small className="muted">Forgot password?</small>}
        </div>
      </form>
    </div>
  );
}

const EMPTY_PET = { type: '', age: '', gender: '', breed: '', since: '', vaccinated: '', traits: '' };

// ===== Profile =====
function Profile() {
  const { user, updateUser, signOut, bookmarks, toggleBookmark, pets, addPet, removePet, adoptions } = useApp();
  const { state } = useLocation();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(user);
  const [addingPet, setAddingPet] = useState(false);
  const [pet, setPet] = useState(EMPTY_PET);

  useEffect(() => { if (state?.scroll) setTimeout(() => document.getElementById(state.scroll)?.scrollIntoView({ behavior: 'smooth' }), 80); }, [state]);

  const field = (k, label, type = 'text') => (
    <label className="pd__f">{label}
      {editing ? <input type={type} value={draft[k] || ''} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} /> : <span>{user[k]}</span>}
    </label>
  );

  return (
    <div className="profile-page" data-accent="orange">
      <h1 className="hello">Hey, {user.name.split(' ').slice(0, 2).join(' ')}!</h1>
      {/* IMAGE: IMG.profile.cover */}
      <div className="cover"><Img src={IMG.profile.cover} className="fill" /></div>
      <div className="idcard">
        {/* IMAGE: IMG.profile.avatar */}
        <span className="avatar avatar--lg"><Img src={IMG.profile.avatar} className="fill" fallback={user.name[0]} /></span>
        <h2>{user.name}</h2><small>User ID: {user.userId}</small><p>{user.bio}</p>
        <div className="idcard__btns">
          <button className="btn btn--orange btn--sm" onClick={() => { setDraft(user); setEditing(true); }}>Edit profile</button>
          <button className="btn btn--cream btn--sm" onClick={signOut}>Sign out</button>
        </div>
      </div>

      {adoptions.length > 0 && (
        <div className="status">
          <Icon name="mail" size={26} />
          <p><b>Adoption Status: Pending</b><br />Your adoption status has been successfully sent to your chosen shelter. Please wait for the shelter's point person to reach out to you.</p>
        </div>
      )}

      <h3 className="sec-h"><Icon name="user" size={16} /> Personal Public Data {editing && <em>Editing</em>}</h3>
      <div className="pd">
        <div className="pd__grid">
          {field('email', 'Email Address', 'email')}{field('birthday', 'Birthday')}
          {field('phone', 'Phone Number', 'tel')}{field('age', 'Age')}
          {field('address', 'Address')}{field('gender', 'Gender')}
          {editing && field('bio', 'Edit Bio')}
        </div>
        {editing && <div className="pd__btns"><button className="btn btn--cream btn--sm" onClick={() => setEditing(false)}>Cancel</button><button className="btn btn--green btn--sm" onClick={() => { updateUser(draft); setEditing(false); }}>Save Profile</button></div>}
      </div>

      <h3 className="sec-h"><Paw size={16} color="var(--orange)" /> Pet History</h3>
      <div className="pets">
        <button className="btn btn--orange btn--sm" onClick={() => setAddingPet(!addingPet)}>{addingPet ? 'Cancel' : 'Add Pet History'} <Icon name="plus" size={12} /></button>
        {addingPet && (
          <form className="pets__form" onSubmit={(e) => { e.preventDefault(); addPet(pet); setPet(EMPTY_PET); setAddingPet(false); }}>
            {[['type', 'Type of pet'], ['age', 'Age'], ['gender', 'Gender'], ['breed', 'Breed'], ['vaccinated', 'Vaccinated?'], ['since', 'Since when'], ['traits', 'Traits']].map(([k, l]) => (
              <input key={k} placeholder={l} aria-label={l} required value={pet[k]} onChange={(e) => setPet({ ...pet, [k]: e.target.value })} />
            ))}
            <button className="btn btn--orange btn--sm" type="submit">Save to pet history</button>
          </form>
        )}
        <ul className="pets__list">
          {pets.length === 0 && <li className="muted">No pets added yet.</li>}
          {pets.map((p, i) => (
            <li key={i}>
              <Paw size={14} color="var(--orange)" />
              {[p.type, p.age, p.gender, p.breed, p.vaccinated, p.since].map((x, j) => <span key={j} className="tag tag--peach">{x}</span>)}
              <span className="tag tag--blue">{p.traits}</span>
              <button aria-label="Remove pet" onClick={() => removePet(i)}><Icon name="trash" size={14} /></button>
            </li>
          ))}
        </ul>
      </div>

      <h3 className="sec-h" id="bookmarks"><Icon name="bookmark" size={16} /> Bookmarks</h3>
      <div className="bm-grid">
        {bookmarks.length === 0 && <p className="empty">No bookmarks yet. <Link to="/adoption">Find a cat</Link> and tap the bookmark icon.</p>}
        {bookmarks.map((id) => getCat(id)).filter(Boolean).map((c) => (
          <article key={c.id} className="mini-card hover-lift">
            <CatPhoto cat={c} /><h3>{c.name}</h3><small>{c.breed}</small>
            <p>{ageLabel(c.ageMonths)} · {c.sex} · {c.temperament}</p>
            <div className="tags"><Link to={`/adoption/${c.id}`} className="tag tag--blue">View</Link><button className="tag tag--blue" onClick={() => toggleBookmark(c.id)}>Remove</button></div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function Account() {
  const { user } = useApp();
  return user ? <Profile /> : <Auth />;
}
