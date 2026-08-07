import React, { useCallback, useRef, useState } from 'react';
import { profile, socials } from '../../../data';

/** Contact — same /api/send-email endpoint and payload as every other mode. */

const EMPTY = { firstName: '', lastName: '', email: '', subject: '', message: '' };

const validate = (values) => {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'Required';
  if (!values.lastName.trim()) errors.lastName = 'Required';
  if (!values.email.trim()) errors.email = 'Required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Enter a valid email';
  if (!values.subject.trim()) errors.subject = 'Required';
  if (!values.message.trim()) errors.message = 'Required';
  else if (values.message.trim().length < 10) errors.message = 'A little more detail, please';
  return errors;
};

const Field = ({ name, label, type = 'text', textarea, values, errors, onChange, autoComplete }) => (
  <div className={`vp-field${errors[name] ? ' vp-field--invalid' : ''}`}>
    <label htmlFor={`vp-${name}`}>{label}</label>
    {textarea ? (
      <textarea
        id={`vp-${name}`}
        name={name}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `vp-${name}-error` : undefined}
      />
    ) : (
      <input
        id={`vp-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `vp-${name}-error` : undefined}
      />
    )}
    {errors[name] && (
      <span className="vp-field__error" id={`vp-${name}-error`}>
        {errors[name]}
      </span>
    )}
  </div>
);

const Contact = () => {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const statusRef = useRef(null);

  const handleChange = useCallback((event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      const found = validate(values);
      setErrors(found);
      if (Object.keys(found).length > 0) {
        document.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }

      setStatus('sending');
      try {
        const response = await fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        });
        if (!response.ok) throw new Error(`send failed: ${response.status}`);
        setStatus('sent');
        setValues(EMPTY);
      } catch (error) {
        console.error('[visionpro] contact submit failed:', error);
        setStatus('error');
      }
      statusRef.current?.focus();
    },
    [values]
  );

  return (
    <div className="vp-page">
      <div className="pv-container">
        <p className="vp-eyebrow">Contact</p>
        <h1 className="vp-title" style={{ marginTop: '0.75rem', fontSize: 'clamp(2.2rem,6vw,4rem)' }}>
          Say <em>hello</em>
        </h1>
        <p className="vp-lede" style={{ marginTop: '1.25rem' }}>
          Messages arrive at {profile.email}. I reply within a day.
        </p>

        <div
          style={{
            display: 'grid',
            gap: '1.5rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 21rem), 1fr))',
            marginTop: '3rem',
            alignItems: 'start',
          }}
        >
          <form className="vp-glass" onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'grid', gap: '0 1rem', gridTemplateColumns: '1fr 1fr' }}>
              <Field name="firstName" label="First name" autoComplete="given-name" values={values} errors={errors} onChange={handleChange} />
              <Field name="lastName" label="Last name" autoComplete="family-name" values={values} errors={errors} onChange={handleChange} />
            </div>
            <Field name="email" label="Email" type="email" autoComplete="email" values={values} errors={errors} onChange={handleChange} />
            <Field name="subject" label="Subject" values={values} errors={errors} onChange={handleChange} />
            <Field name="message" label="Message" textarea values={values} errors={errors} onChange={handleChange} />

            <button type="submit" className="vp-btn vp-btn--primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>

            <p
              ref={statusRef}
              tabIndex={-1}
              role="status"
              aria-live="polite"
              className="vp-meta"
              style={{ marginTop: '1rem', color: status === 'error' ? '#ffb4b4' : 'var(--pv-accent)' }}
            >
              {status === 'sent' && 'Sent — a confirmation is on its way to you.'}
              {status === 'error' && 'That did not go through. Try a direct channel instead.'}
            </p>
          </form>

          <div className="vp-glass">
            <p className="vp-eyebrow">Elsewhere</p>
            <ul style={{ marginTop: '1rem' }}>
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.url}
                    target={social.url.startsWith('http') ? '_blank' : undefined}
                    rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      padding: '0.7rem 0',
                      borderBottom: '1px solid var(--pv-border)',
                    }}
                  >
                    <i className={social.icon} aria-hidden="true" style={{ width: '1.2rem' }} />
                    <span>{social.label}</span>
                    <span className="vp-meta" style={{ marginLeft: 'auto' }}>
                      {social.handle}
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <p className="vp-eyebrow" style={{ marginTop: '1.75rem' }}>
              Based in
            </p>
            <p className="vp-body" style={{ marginTop: '0.4rem' }}>
              {profile.location}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
