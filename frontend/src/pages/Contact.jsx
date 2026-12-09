import { useState } from 'react';
import { Icon, Mascot } from '../components/Art.jsx';
import { IMG } from '../images.js';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const submit = (e) => { e.preventDefault(); setSent(true); e.target.reset(); };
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
        <label>Full Name<input required /></label>
        <label>Email<input type="email" required /></label>
        <label>Subject<input required /></label>
        <label>Message<textarea rows="5" required /></label>
        {sent && <p className="ok" role="status">Message sent! We'll get back to you by email.</p>}
        <button className="btn btn--green" type="submit">Send Message <Icon name="arrow" size={16} /></button>
      </form>
    </section>
  );
}