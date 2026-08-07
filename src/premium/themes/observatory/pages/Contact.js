import React, { useCallback, useRef, useState } from 'react';
import { profile, socials } from '../../../data';

/**
 * Signal transmission.
 *
 * Same endpoint and payload as every other mode — /api/send-email with
 * firstName, lastName, email, subject, message — so all three surfaces deliver
 * to the same inbox.
 */

const EMPTY = { firstName: '', lastName: '', email: '', subject: '', message: '' };

const validate = (values) => {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'Required';
  if (!values.lastName.trim()) errors.lastName = 'Required';
  if (!values.email.trim()) errors.email = 'Required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Enter a valid address';
  if (!values.subject.trim()) errors.subject = 'Required';
  if (!values.message.trim()) errors.message = 'Required';
  else if (values.message.trim().length < 10) errors.message = 'At least 10 characters';
  return errors;
};

const Field = ({ name, label, type = 'text', textarea, values, errors, onChange, autoComplete }) => (
  <div className={`ob-field${errors[name] ? ' ob-field--invalid' : ''}`}>
    <label htmlFor={`ob-${name}`}>{label}</label>
    {textarea ? (
      <textarea
        id={`ob-${name}`}
        name={name}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `ob-${name}-error` : undefined}
      />
    ) : (
      <input
        id={`ob-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `ob-${name}-error` : undefined}
      />
    )}
    {errors[name] && (
      <span className="ob-field__error" id={`ob-${name}-error`}>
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
        console.error('[observatory] contact submit failed:', error);
        setStatus('error');
      }
      statusRef.current?.focus();
    },
    [values]
  );

  return (
    <div className="ob-page">
      <div className="pv-container">
        <p className="ob-eyebrow">Signal</p>
        <h1 className="ob-title" style={{ margin: '1.25rem auto 1.5rem', fontSize: 'clamp(2.4rem,7vw,5rem)' }}>
          Send a <em>transmission</em>
        </h1>
        <p className="ob-lede" style={{ margin: '0 auto 3.5rem' }}>
          It reaches {profile.email}. Replies usually take hours, not weeks.
        </p>

        <div
          style={{
            display: 'grid',
            gap: '2rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 20rem), 1fr))',
            alignItems: 'start',
          }}
        >
          <form className="ob-panel" onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'grid', gap: '0 1rem', gridTemplateColumns: '1fr 1fr' }}>
              <Field name="firstName" label="First name" autoComplete="given-name" values={values} errors={errors} onChange={handleChange} />
              <Field name="lastName" label="Last name" autoComplete="family-name" values={values} errors={errors} onChange={handleChange} />
            </div>
            <Field name="email" label="Return frequency" type="email" autoComplete="email" values={values} errors={errors} onChange={handleChange} />
            <Field name="subject" label="Subject" values={values} errors={errors} onChange={handleChange} />
            <Field name="message" label="Message" textarea values={values} errors={errors} onChange={handleChange} />

            <button type="submit" className="ob-btn" disabled={status === 'sending'}>
              {status === 'sending' ? 'Transmitting…' : 'Transmit'}
            </button>

            <p
              ref={statusRef}
              tabIndex={-1}
              role="status"
              aria-live="polite"
              className="ob-meta"
              style={{
                marginTop: '1rem',
                letterSpacing: '0.1em',
                color: status === 'error' ? '#ff9d9d' : 'var(--pv-accent)',
              }}
            >
              {status === 'sent' && 'Received. A confirmation is on its way to you.'}
              {status === 'error' && 'Transmission failed — try a direct channel below.'}
            </p>
          </form>

          <div className="ob-panel">
            <p className="ob-meta">Direct channels</p>
            <ul style={{ display: 'grid', gap: '0.5rem', marginTop: '1rem' }}>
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
                      padding: '0.6rem 0',
                      borderBottom: '1px solid var(--pv-border)',
                    }}
                  >
                    <i className={social.icon} aria-hidden="true" style={{ width: '1.2rem' }} />
                    <span>{social.label}</span>
                    <span className="ob-meta" style={{ marginLeft: 'auto' }}>
                      {social.handle}
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <p className="ob-meta" style={{ marginTop: '1.5rem' }}>
              Ground station
            </p>
            <p className="ob-body" style={{ marginTop: '0.4rem' }}>
              {profile.location}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
