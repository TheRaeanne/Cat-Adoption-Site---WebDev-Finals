import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { getMe, loginUser, registerUser, updateMe } from '../api.js';
import { CatPhoto, Icon, Img, Mascot, Paw } from '../components/Art.jsx';
import { IMG } from '../images.js';
import { getCat, ageLabel } from '../data.js';

// ===== Sign up / Log in =====
function Auth() {
  const { signIn } = useApp();
  const [mode, setMode] = useState('up');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [fullName, setFullName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [show, setShow] = useState(false);
  const [phone, setPhone] = useState(false);
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const up = mode === 'up';
  const reset = mode === 'reset';
  const mobile = window.matchMedia('(max-width: 700px)').matches;
  const rules = [
    ['Minimum of 8 characters', pw.length >= 8],
    ['At least 1 digit', /\d/.test(pw)],
    ['At least 1 uppercase', /[A-Z]/.test(pw)],
    ['At least 1 special character', /[^A-Za-z0-9]/.test(pw)],
  ];
  const met = rules.filter((r) => r[1]).length;
  const strength = met === 4 ? 'Strong' : met === 3 ? 'Medium' : 'Weak';

  const go = (m) => {
    setMode(m);
    setPw('');
    setConfirm('');
    setMsg('');
    setAgreed(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');

    if (reset) return setMsg('Demo only: no reset email is sent yet.');
    if (!agreed) return setMsg('Please agree to the terms and services.');

    if (up) {
      if (met < 4) return setMsg('Please meet all the password rules.');
      if (pw !== confirm) return setMsg("Passwords don't match.");

      const combinedName = mobile
        ? `${firstName.trim()} ${lastName.trim()}`.trim()
        : fullName.trim();

      if (!combinedName) {
        return setMsg(mobile ? 'Please enter your first and last name.' : 'Please enter your full name.');
      }
      if (phone) {
        return setMsg('Email is required for account registration right now. Switch to email instead.');
      }

      try {
        setSubmitting(true);
        const res = await registerUser({
          full_name: combinedName,
          email: emailOrPhone.trim(),
          password: pw,
        });
        signIn(res.adopter);
      } catch (err) {
        setMsg(err.message || 'Sign up failed.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    try {
      setSubmitting(true);
      const res = await loginUser({
        email: loginEmail.trim(),
        password: pw,
      });
      signIn(res.adopter);
    } catch (err) {
      setMsg(err.message || 'Log in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const field = (icon, label, { key, ...props }, extra) => (
    <label className="auth__field">
      {!mobile && <><Icon name={icon} size={24} /><span>{label}</span></>}
      <input key={key} aria-label={label} required {...props} placeholder={mobile ? label : props.placeholder} />
      {extra}
    </label>
  );

  const eye = (
    <button
      type="button"
      className="auth__eye"
      aria-label={show ? 'Hide password' : 'Show password'}
      onClick={() => setShow(!show)}
    >
      <Icon name={show ? 'eye' : 'eyeOff'} size={24} />
    </button>
  );

  return (
    <div data-accent="orange">
      <section className="page-head auth-h">
        <h1>Join us and find your <br /><i className="blue">purr-tner!</i></h1>
      </section>
      <form className="auth" data-mode={mode} onSubmit={submit}>
        <Mascot className="auth__cat" src={IMG.mascot.auth} />
        <div className="auth__title">
          <h2>{up ? 'Sign up to' : reset ? 'Reset your' : 'Log In to'} Pawsitively <i>Yours</i>{reset && ' password'}</h2>
          <p className="auth__switch">
            {up ? 'Already have an account?' : reset ? 'Remembered it?' : "Don't have an account?"}{' '}
            <button type="button" className="link" onClick={() => go(up || reset ? 'in' : 'up')}>
              {up || reset ? 'Login' : 'Sign up'}
            </button>
          </p>
          {!reset && (
            <>
              <p className="auth__or">Or</p>
              <button
                type="button"
                className="btn btn--white auth__google"
                onClick={() => setMsg('Google sign-in is not available yet.')}
              >
                <Img src={IMG.mascot.google} fallback={<b>G</b>} />
                {mobile ? 'Sign in with Google' : 'Sign in using your google account'}
              </button>
            </>
          )}
        </div>
        <div className="auth__fields">
          {up && (mobile ? (
            <div className="auth__names">
              {field('user', 'First Name', {
                value: firstName,
                onChange: (e) => setFirstName(e.target.value),
              })}
              {field('user', 'Last Name', {
                value: lastName,
                onChange: (e) => setLastName(e.target.value),
              })}
            </div>
          ) : field('user', 'Full Name', {
            value: fullName,
            onChange: (e) => setFullName(e.target.value),
            placeholder: 'Ex. Juan P. Dela Cruz Jr.',
          }))}

          {up && field('mail', phone ? 'Phone Number' : 'Email', {
            key: phone ? 'tel' : 'email',
            type: phone ? 'tel' : 'email',
            value: emailOrPhone,
            onChange: (e) => setEmailOrPhone(e.target.value),
            placeholder: phone ? 'Ex. 09XXXXXXXXX' : 'Ex. juanpdelacruzjr1@gmail.com',
          })}

          {reset && field('mail', 'Email', {
            type: 'email',
            placeholder: 'Ex. juanpdelacruzjr1@gmail.com',
          })}

          {mode === 'in' && field('mail', 'Email', {
            type: 'email',
            value: loginEmail,
            onChange: (e) => setLoginEmail(e.target.value),
            placeholder: 'Ex. juanpdelacruzjr1@gmail.com',
          })}

          {!reset && field('lock', 'Password', {
            type: show ? 'text' : 'password',
            value: pw,
            onChange: (e) => setPw(e.target.value),
            placeholder: '************',
          }, eye)}

          {up && (
            <>
              <div className={`meter meter--${strength}`}><i /><small>{strength} Password</small></div>
              <div className="auth__rules">
                {rules.map(([text, ok]) => <span key={text} className={ok ? 'ok' : ''}>{text}</span>)}
              </div>
              {field('lock', 'Confirm password', {
                type: show ? 'text' : 'password',
                value: confirm,
                onChange: (e) => setConfirm(e.target.value),
                placeholder: '************',
              }, eye)}
            </>
          )}

          {!reset && (
            <label className="check">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} required />
              {' '}I have read and agree with the terms and services of the website
            </label>
          )}

          {msg && <p className="red" role="alert">{msg}</p>}

          <div className="auth__btns">
            {up && !mobile && (
              <button type="button" className="btn btn--white" onClick={() => setPhone(!phone)}>
                {phone ? 'Use email instead' : 'Use phone number instead'}
              </button>
            )}
            <button className="btn btn--white auth__submit" type="submit" disabled={submitting}>
              {submitting ? 'Please wait...' : reset ? 'Send reset link' : up ? (mobile ? 'Create Account' : 'Sign Up') : 'Log In'}
            </button>
          </div>

          {mode === 'in' && (
            <button type="button" className="link auth__forgot" onClick={() => go('reset')}>
              Forgot password
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

const EMPTY_PET = { type: '', age: '', gender: '', breed: '', status: '', since: '', vaccinated: '', traits: '' };

// ===== Profile =====
// ===== Profile =====
// ===== Profile =====
function Profile() {
  const { user, updateUser, signOut, bookmarks, toggleBookmark, pets, setPets, addPet, removePet, adoptions } = useApp();
  const { state } = useLocation();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(user);
  const [addingPet, setAddingPet] = useState(false);
  const [pet, setPet] = useState(EMPTY_PET);
  const [drafts] = useState(() => Object.keys(localStorage).filter((k) => k.startsWith('py-draft-')).map((k) => { try { return { ...JSON.parse(localStorage.getItem(k)), id: k.slice(9) }; } catch { return null; } }).filter((d) => d && getCat(d.id)).sort((a, b) => (b._saved || 0) - (a._saved || 0)));
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    let active = true;
    getMe()
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.applications)) {
          setApplications(data.applications);
        }
        if (Array.isArray(data.pets)) {
          setPets(data.pets);
        }
        updateUser({
          name: data.full_name ?? user.name,
          email: data.email ?? user.email,
          phone: data.contact_number ?? user.phone,
          address: data.address ?? user.address,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => { if (state?.scroll) setTimeout(() => document.getElementById(state.scroll)?.scrollIntoView({ behavior: 'smooth' }), 80); }, [state]);

  const startEdit = () => { setDraft(user); setEditing(true); };

  const handleSaveProfile = async () => {
    try {
      const res = await updateMe({
        full_name: draft.name,
        contact_number: draft.phone,
        address: draft.address,
      });
      const updated = res.adopter || {};
      updateUser({
        ...draft,
        name: updated.full_name ?? draft.name,
        email: updated.email ?? draft.email,
        phone: updated.contact_number ?? draft.phone,
        address: updated.address ?? draft.address,
      });
      setEditing(false);
    } catch (err) {
      alert(err.message || 'Could not update profile');
    }
  };

  const field = (k, label, icon, type = 'text') => (
    <label className="pd__f"><small>{icon && <Icon name={icon} size={16} />}{label}</small>
      {editing
        ? <span><input type={type} value={draft[k] || ''} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} /><Icon name="edit" size={14} /></span>
        : <span onClick={startEdit}>{user[k]}<Icon name="edit" size={14} /></span>}
    </label>
  );

  return (
    <div className="profile-page" data-accent="orange">
      <h1 className="hello">Hey, {user.name.split(' ').slice(0, 2).join(' ')}!</h1>
      <div className="cover"><Img src={IMG.profile.cover} className="fill" /></div>
      <div className="idcard">
        <span className="avatar avatar--lg"><Img src={IMG.profile.avatar} className="fill" fallback={user.name[0]} /></span>
        <h2><Paw size={28} color="var(--green)" /> {user.name}</h2><small>User ID: {user.userId}</small><p>{user.bio}</p>
        <div className="idcard__btns">
          <button className={`btn ${editing ? 'btn--green' : 'btn--orange'} btn--sm`} onClick={startEdit}><Icon name="edit" size={14} /> Edit profile</button>
          <button className="btn btn--cream btn--sm" onClick={signOut}>Sign out</button>
        </div>
      </div>

      {applications.map((app) => (
        <div className="status" key={app.application_id}>
          <Icon name="mail" size={44} />
          <p>
            <b>{app.cat_name} — {app.current_status}</b><br />
            Shelter: {app.shelter_name}
            {app.submitted_at ? ` · Submitted: ${app.submitted_at}` : ''}
            {app.latest_remarks ? <><br />Remarks: {app.latest_remarks}</> : null}
          </p>
        </div>
      ))}

      {adoptions.length > 0 && (
        <div className="status">
          <Icon name="mail" size={44} />
          <p><b>Adoption Status: Pending</b><br />Your adoption status has been successfully sent to your chosen shelter. Please wait for the shelter's point person to reach out to you.</p>
        </div>
      )}
      {drafts.map((d) => { const c = getCat(d.id); return (
        <div className="status" key={d.id}>
          <Icon name="mail" size={44} />
          <p><b>Draft Saved: {c.name}</b><br />Your request for {c.name} was saved{d._saved ? ` on ${new Date(d._saved).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })}` : ''}. <Link to={`/adoption/${d.id}/apply`} className="link">Continue your request</Link></p>
        </div>
      ); })}

      <h3 className="sec-h"><Icon name="user" size={30} /> Personal Public Data {editing && <em><Paw size={16} color="var(--green)" /> Editing</em>}</h3>
      <div className="pd">
        <div className="pd__grid">
          <div>{field('email', 'Email Address', 'mail', 'email')}{field('phone', 'Phone Number', 'phone', 'tel')}{field('address', 'Address', 'pin')}</div>
          <div>{editing && field('name', 'Name', 'user')}<div>{field('birthday', 'Birthdate', 'cake')}{field('age', 'Age')}</div>{field('gender', 'Gender')}</div>
          {editing && <div style={{ gridColumn: '1 / -1' }}>{field('bio', 'Edit Bio')}</div>}
        </div>
        {editing && <div className="pd__btns"><button className="btn btn--cream btn--sm" onClick={() => setEditing(false)}>Cancel</button><button className="btn btn--green btn--sm" onClick={handleSaveProfile}>Save Profile</button></div>}
      </div>

      <h3 className="sec-h" style={{ '--c': 'var(--orange)' }}><Paw size={30} color="var(--orange)" /> Pet History</h3>
      <div className="pets">
        <button className="btn btn--orange btn--sm" onClick={() => setAddingPet(!addingPet)}>{addingPet ? 'Cancel' : 'Add Pet History'} <Icon name="plus" size={12} /></button>
        {addingPet && (
          <form
            className="pets__form"
            onSubmit={(e) => {
              e.preventDefault();
              addPet(pet);
              setPet(EMPTY_PET);
              setAddingPet(false);
            }}
          >
            {[['type', 'Type of pet'], ['age', 'Age'], ['gender', 'Gender'], ['breed', 'Breed'], ['vaccinated', 'Vaccinated?'], ['since', 'Since when'], ['status', 'Deceased or alive?'], ['traits', 'Traits']].map(([k, l]) => (
              <input key={k} placeholder={l} aria-label={l} required value={pet[k]} onChange={(e) => setPet({ ...pet, [k]: e.target.value })} />
            ))}
            <button className="btn btn--orange btn--sm" type="submit">Save to pet history</button>
          </form>
        )}
        <ul className="pets__list">
          {pets.length === 0 && <li className="muted">No pets added yet.</li>}
          {pets.map((p, i) => (
            <li key={i}>
              <span className="tag tag--peach"><Paw size={14} color="var(--orange)" /> {p.type}</span>
              {[p.age, p.gender, p.breed, p.status, p.since, p.vaccinated, ...(p.traits || '').split(',').map((t) => t.trim())].filter(Boolean).map((x, j) => <span key={j} className="tag tag--peach">{x}</span>)}
              <button aria-label="Remove pet" onClick={() => removePet(i)}><Icon name="trash" size={18} /></button>
            </li>
          ))}
        </ul>
      </div>

      <h3 className="sec-h" id="bookmarks" style={{ '--c': 'var(--green)' }}><Icon name="bookmark" size={30} /> Bookmarks</h3>
      <div className="bm-grid">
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
