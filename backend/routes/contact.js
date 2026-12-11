import { useState } from 'react';
import { Icon, Mascot } from '../components/Art.jsx';
import { IMG } from '../images.js';

export default function Contact() {
  const [form, setForm] = useState({ full_name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const updateField = (field) => (e) => {
    setSent(false);
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const submit = (e) => {
    e.preventDefault();
    setSent(true);
    setForm({ full_name: '', email: '', subject: '', message: '' });
  };

  return (
    <section className="contact" data-accent="red">
      <div className="contact__info">
        <h1 className="blue">Help Us,<br />Help Them!</h1>
        <p>Have questions about adopting, finding shelters, or helping a cat find its forever home? We're here to help. Reach out to us!</p>
        <ul>
          <li><span className="round round--blue"><Icon name="facebook" /></span><span className="hide-sm">Pawsitively Yours PH</span></li>
          <li>
            <a className="round round--blue" href="mailto:pawsitivelyyoursph@gmail.com" aria-label="Email us"><Icon name="mail" /></a>
            <a className="hide-sm" href="mailto:pawsitivelyyoursph@gmail.com">pawsitivelyyoursph@gmail.com</a>
          </li>
          <li><span className="round round--blue"><Icon name="insta" /></span><span className="hide-sm">@PawsitivelyYoursPH</span></li>
        </ul>
      </div>
      <form className="contact__form" onSubmit={submit}>
        <Mascot className="contact__mascot" src={IMG.mascot.contact} />
        <label>Full Name<input value={form.full_name} onChange={updateField('full_name')} required /></label>
        <label>Email<input type="email" value={form.email} onChange={updateField('email')} required /></label>
        <label>Subject<input value={form.subject} onChange={updateField('subject')} required /></label>
        <label>Message<textarea rows="5" value={form.message} onChange={updateField('message')} required /></label>
        {sent && <p className="ok" role="status">Message sent! We'll get back to you by email.</p>}
        <button className="btn btn--green" type="submit">
          Send Message <Icon name="arrow" size={16} />
        </button>
      </form>
    </section>
  );
}
