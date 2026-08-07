import React, { useCallback, useRef, useState } from 'react';
import { profile, socials } from '../../../data';

/** Comms — same /api/send-email endpoint and payload as every other mode. */

const EMPTY = { firstName: '', lastName: '', email: '', subject: '', message: '' };

const validate = (values) => {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'Required';
  if (!values.lastName.trim()) errors.lastName = 'Required';
  if (!values.email.trim()) errors.email = 'Required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Malformed';
  if (!values.subject.trim()) errors.subject = 'Required';
  if (!values.message.trim()) errors.message = 'Required';
  else if (values.message.trim().length < 10) errors.message = 'Too short';
  return errors;
};

const Field = ({ name, label, type = 'text', textarea, values, errors, onChange, autoComplete }) => (
  <div className={`jv-field${errors[name] ? ' jv-field--invalid' : ''}`}>
    <label htmlFor={`jv-${name}`}>{label}</label>
    {textarea ? (
      <textarea
        id={`jv-${name}`}
        name={name}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `jv-${name}-error` : undefined}
      />
    ) : (
      <input
        id={`jv-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `jv-${name}-error` : undefined}
      />
    )}
    {errors[name] && (
      <span className="jv-field__error" id={`jv-${name}-error`}>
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
        console.error('[jarvis] contact submit failed:', error);
        setStatus('error');
      }
      statusRef.current?.focus();
    },
    [values]
  );

  return (
    <div className="jv-page">
      <div className="pv-container">
        <p className="jv-eyebrow">Comms</p>
        <h1 className="jv-title" style={{ marginTop: '1rem', fontSize: 'clamp(2rem,6vw,4rem)' }}>
          <strong>Open channel</strong>
        </h1>
        <p className="jv-body" style={{ marginTop: '1.25rem' }}>
          Routed to {profile.email}. Expect a response inside a day.
        </p>

        <div
          style={{
            display: 'grid',
            gap: '1.25rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 20rem), 1fr))',
            marginTop: '2.5rem',
            alignItems: 'start',
          }}
        >
          <form className="jv-panel" onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'grid', gap: '0 1rem', gridTemplateColumns: '1fr 1fr' }}>
              <Field name="firstName" label="First name" autoComplete="given-name" values={values} errors={errors} onChange={handleChange} />
              <Field name="lastName" label="Last name" autoComplete="family-name" values={values} errors={errors} onChange={handleChange} />
            </div>
            <Field name="email" label="Return channel" type="email" autoComplete="email" values={values} errors={errors} onChange={handleChange} />
            <Field name="subject" label="Subject" values={values} errors={errors} onChange={handleChange} />
            <Field name="message" label="Message" textarea values={values} errors={errors} onChange={handleChange} />

            <button type="submit" className="jv-btn" disabled={status === 'sending'}>
              {status === 'sending' ? 'Transmitting…' : 'Transmit'}
            </button>

            <p
              ref={statusRef}
              tabIndex={-1}
              role="status"
              aria-live="polite"
              className="jv-mono"
              style={{ marginTop: '1rem', color: status === 'error' ? '#ff7a7a' : 'var(--pv-accent)' }}
            >
              {status === 'sent' && 'Message received. Confirmation dispatched.'}
              {status === 'error' && 'Channel failure — use a direct link.'}
            </p>
          </form>

          <div className="jv-panel">
            <p className="jv-eyebrow">Direct links</p>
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
                      padding: '0.6rem 0',
                      borderBottom: '1px solid var(--pv-border)',
                    }}
                  >
                    <i className={social.icon} aria-hidden="true" style={{ width: '1.2rem' }} />
                    <span>{social.label}</span>
                    <span className="jv-mono" style={{ marginLeft: 'auto' }}>
                      {social.handle}
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <p className="jv-eyebrow" style={{ marginTop: '1.5rem' }}>
              Position
            </p>
            <p className="jv-body" style={{ marginTop: '0.4rem' }}>
              {profile.location}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
