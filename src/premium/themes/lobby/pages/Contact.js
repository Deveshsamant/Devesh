import React, { useCallback, useRef, useState } from 'react';
import { profile, socials } from '../../../data';

/** Squad up — same /api/send-email endpoint and payload as every other mode. */

const EMPTY = { firstName: '', lastName: '', email: '', subject: '', message: '' };

const validate = (values) => {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'Required';
  if (!values.lastName.trim()) errors.lastName = 'Required';
  if (!values.email.trim()) errors.email = 'Required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Invalid';
  if (!values.subject.trim()) errors.subject = 'Required';
  if (!values.message.trim()) errors.message = 'Required';
  else if (values.message.trim().length < 10) errors.message = 'Too short';
  return errors;
};

const Field = ({ name, label, type = 'text', textarea, values, errors, onChange, autoComplete }) => (
  <div className={`lb-field${errors[name] ? ' lb-field--invalid' : ''}`}>
    <label htmlFor={`lb-${name}`}>{label}</label>
    {textarea ? (
      <textarea
        id={`lb-${name}`}
        name={name}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `lb-${name}-error` : undefined}
      />
    ) : (
      <input
        id={`lb-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `lb-${name}-error` : undefined}
      />
    )}
    {errors[name] && (
      <span className="lb-field__error" id={`lb-${name}-error`}>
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
        console.error('[lobby] contact submit failed:', error);
        setStatus('error');
      }
      statusRef.current?.focus();
    },
    [values]
  );

  return (
    <div className="lb-page">
      <span className="lb-eyebrow">
        <span>Squad up</span>
      </span>

      <h1 className="lb-title" style={{ margin: '1.25rem 0 1rem', fontSize: 'clamp(2.5rem,8vw,6rem)' }}>
        Invite
      </h1>

      <p className="lb-body">Messages land at {profile.email}. Replies take hours, not weeks.</p>

      <div className="lb-columns">
        <form className="lb-panel" onSubmit={handleSubmit} noValidate>
          <div style={{ display: 'grid', gap: '0 1rem', gridTemplateColumns: '1fr 1fr' }}>
            <Field name="firstName" label="First name" autoComplete="given-name" values={values} errors={errors} onChange={handleChange} />
            <Field name="lastName" label="Last name" autoComplete="family-name" values={values} errors={errors} onChange={handleChange} />
          </div>
          <Field name="email" label="Email" type="email" autoComplete="email" values={values} errors={errors} onChange={handleChange} />
          <Field name="subject" label="Subject" values={values} errors={errors} onChange={handleChange} />
          <Field name="message" label="Message" textarea values={values} errors={errors} onChange={handleChange} />

          <button type="submit" className="lb-btn lb-btn--primary" disabled={status === 'sending'}>
            <span>{status === 'sending' ? 'Sending…' : 'Send invite'}</span>
          </button>

          <p
            ref={statusRef}
            tabIndex={-1}
            role="status"
            aria-live="polite"
            className="lb-meta"
            style={{
              marginTop: '1rem',
              color: status === 'error' ? '#ff6b6b' : 'var(--pv-accent)',
            }}
          >
            {status === 'sent' && 'Invite sent — confirmation on its way to you.'}
            {status === 'error' && 'Send failed — use a direct channel instead.'}
          </p>
        </form>

        <div className="lb-panel" style={{ borderLeftColor: 'var(--pv-accent-2)' }}>
          <p className="lb-meta">Direct channels</p>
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
                    borderBottom: '1px solid var(--pv-border)',
                  }}
                >
                  <i className={social.icon} aria-hidden="true" style={{ width: '1.2rem' }} />
                  <span>{social.label}</span>
                  <span className="lb-meta" style={{ marginLeft: 'auto' }}>
                    {social.handle}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <p className="lb-meta" style={{ marginTop: '1.5rem' }}>
            Region
          </p>
          <p className="lb-body" style={{ marginTop: '0.35rem' }}>
            {profile.location}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Contact;
