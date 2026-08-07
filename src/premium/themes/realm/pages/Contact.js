import React, { useCallback, useRef, useState } from 'react';
import { profile, socials } from '../../../data';

/** Send a raven — same /api/send-email endpoint and payload as every mode. */

const EMPTY = { firstName: '', lastName: '', email: '', subject: '', message: '' };

const validate = (values) => {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'Required';
  if (!values.lastName.trim()) errors.lastName = 'Required';
  if (!values.email.trim()) errors.email = 'Required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'That address is not valid';
  if (!values.subject.trim()) errors.subject = 'Required';
  if (!values.message.trim()) errors.message = 'Required';
  else if (values.message.trim().length < 10) errors.message = 'Say a little more';
  return errors;
};

const Field = ({ name, label, type = 'text', textarea, values, errors, onChange, autoComplete }) => (
  <div className={`rl-field${errors[name] ? ' rl-field--invalid' : ''}`}>
    <label htmlFor={`rl-${name}`}>{label}</label>
    {textarea ? (
      <textarea
        id={`rl-${name}`}
        name={name}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `rl-${name}-error` : undefined}
      />
    ) : (
      <input
        id={`rl-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `rl-${name}-error` : undefined}
      />
    )}
    {errors[name] && (
      <span className="rl-field__error" id={`rl-${name}-error`}>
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
        console.error('[realm] contact submit failed:', error);
        setStatus('error');
      }
      statusRef.current?.focus();
    },
    [values]
  );

  return (
    <div className="rl-page">
      <p className="rl-eyebrow">Send a raven</p>
      <h1 className="rl-title" style={{ margin: '1.2rem 0', fontSize: 'clamp(2.2rem,6vw,4.2rem)' }}>
        Word travels <em>fast</em>
      </h1>
      <p className="rl-lede">It lands at {profile.email}. Replies within a day.</p>

      <div
        style={{
          display: 'grid',
          gap: '1.25rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 20rem), 1fr))',
          marginTop: '2.5rem',
          alignItems: 'start',
        }}
      >
        <form className="rl-scroll" onSubmit={handleSubmit} noValidate>
          <div style={{ display: 'grid', gap: '0 1rem', gridTemplateColumns: '1fr 1fr' }}>
            <Field name="firstName" label="Given name" autoComplete="given-name" values={values} errors={errors} onChange={handleChange} />
            <Field name="lastName" label="Family name" autoComplete="family-name" values={values} errors={errors} onChange={handleChange} />
          </div>
          <Field name="email" label="Where to reply" type="email" autoComplete="email" values={values} errors={errors} onChange={handleChange} />
          <Field name="subject" label="Concerning" values={values} errors={errors} onChange={handleChange} />
          <Field name="message" label="Your message" textarea values={values} errors={errors} onChange={handleChange} />

          <button type="submit" className="rl-btn rl-btn--gold" disabled={status === 'sending'}>
            {status === 'sending' ? 'The raven departs…' : 'Send the raven'}
          </button>

          <p
            ref={statusRef}
            tabIndex={-1}
            role="status"
            aria-live="polite"
            style={{
              marginTop: '1rem',
              fontSize: '0.82rem',
              fontStyle: 'italic',
              color: status === 'error' ? '#9c2b2b' : 'var(--pv-accent-2)',
            }}
          >
            {status === 'sent' && 'The raven arrived. A confirmation flies back to you.'}
            {status === 'error' && 'The raven was lost. Try a road below instead.'}
          </p>
        </form>

        <div className="rl-scroll">
          <p className="rl-eyebrow" style={{ color: 'var(--pv-accent-2)' }}>
            Other roads
          </p>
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
                    gap: '0.75rem',
                    padding: '0.55rem 0',
                    color: 'var(--rl-ink)',
                    borderBottom: '1px solid rgba(46, 36, 23, 0.18)',
                  }}
                >
                  <i className={social.icon} aria-hidden="true" style={{ width: '1.2rem' }} />
                  <span>{social.label}</span>
                  <span className="rl-meta" style={{ marginLeft: 'auto' }}>
                    {social.handle}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <p className="rl-eyebrow" style={{ marginTop: '1.5rem', color: 'var(--pv-accent-2)' }}>
            Found at
          </p>
          <p className="rl-body" style={{ marginTop: '0.4rem' }}>
            {profile.location}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Contact;
