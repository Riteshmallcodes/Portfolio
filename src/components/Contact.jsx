import { useState } from 'react';
import { buildMailto, CONTACT_EMAIL } from '../lib/mailto.js';

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    projectType: 'Website / Landing Page',
    budget: '₹10,000 – ₹25,000',
    message: '',
  });
  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    // No backend: open the visitor's email app with everything pre-filled.
    window.location.href = buildMailto(form);
  };

  return (
    <section id="contact" className="section-pad">
      <div className="container contact-grid">
        <div>
          <span className="eyebrow">Contact</span>
          <h2>Let&apos;s build something useful.</h2>
          <p className="muted">
            Tell me about your project. Submitting opens your email app with the
            message already written — just press send.
          </p>
          <p className="muted">
            Prefer writing directly?{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
          <p className="muted">Gorakhpur, India · Available for freelance work</p>
        </div>
        <form className="contact-form card" onSubmit={handleSubmit}>
          <label>
            Your name
            <input required value={form.name} onChange={update('name')} placeholder="Your name" autoComplete="name" />
          </label>
          <label>
            Your email
            <input required type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" autoComplete="email" />
          </label>
          <label>
            Project type
            <select value={form.projectType} onChange={update('projectType')}>
              <option>Website / Landing Page</option>
              <option>Web App / Tool</option>
              <option>AI Feature / Automation</option>
              <option>Something else</option>
            </select>
          </label>
          <label>
            Budget
            <select value={form.budget} onChange={update('budget')}>
              <option>Under ₹10,000</option>
              <option>₹10,000 – ₹25,000</option>
              <option>₹25,000 – ₹50,000</option>
              <option>₹50,000+</option>
              <option>Not sure yet</option>
            </select>
          </label>
          <label className="full">
            Message
            <textarea required rows="5" value={form.message} onChange={update('message')} placeholder="What do you want to build?" />
          </label>
          <button type="submit" className="btn btn-primary full">Send via Email</button>
        </form>
      </div>
    </section>
  );
}
