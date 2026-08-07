import React, { useCallback, useRef, useState } from 'react';
import { profile, socials } from '../../../data';

/** Input layer — same /api/send-email endpoint and payload as every mode. */

const EMPTY = { firstName: '', lastName: '', email: '', subject: '', message: '' };

const validate = (values) => {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'Required';
  if (!values.lastName.trim()) errors.lastName = 'Required';
  if (!values.email.trim()) errors.email = 'Required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Malformed';
  if (!values.subject.trim()) errors.subject = 'Required';
  if (!values.message.trim()) errors.message = 'Required';
  else if (values.message.trim().length < 10) errors.message = 'Min 10 tokens';
  return errors;
};

const Field = ({ name, label, type = 'text', textarea, values, errors, onChange, autoComplete }) => (
  <div className={`nu-field${errors[name] ? ' nu-field--invalid' : ''}`}>
    <label htmlFor={`nu-${name}`}>{label}</label>
    {textarea ? (
      <textarea
        id={`nu-${name}`}
        name={name}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `nu-${name}-error` : undefined}
      />
    ) : (
      <input
        id={`nu-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `nu-${name}-error` : undefined}
      />
    )}
    {errors[name] && (
      <span className="nu-field__error" id={`nu-${name}-error`}>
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
        console.error('[neural] contact submit failed:', error);
        setStatus('error');
      }
      statusRef.current?.focus();
    },
    [values]
  );

  return (
    <div className="nu-page">
      <p className="nu-tag">Input layer</p>
      <h1 className="nu-title" style={{ margin: '1.25rem 0', fontSize: 'clamp(2.2rem,6vw,4.4rem)' }}>
        Send a <strong>signal</strong>
      </h1>
      <p className="nu-lede">Forwarded to {profile.email}. Response within a day.</p>

      <div className="nu-grid" style={{ alignItems: 'start' }}>
        <form className="nu-node" onSubmit={handleSubmit} noValidate>
          <div style={{ display: 'grid', gap: '0 1rem', gridTemplateColumns: '1fr 1fr' }}>
            <Field name="firstName" label="First name" autoComplete="given-name" values={values} errors={errors} onChange={handleChange} />
            <Field name="lastName" label="Last name" autoComplete="family-name" values={values} errors={errors} onChange={handleChange} />
          </div>
          <Field name="email" label="Return address" type="email" autoComplete="email" values={values} errors={errors} onChange={handleChange} />
          <Field name="subject" label="Subject" values={values} errors={errors} onChange={handleChange} />
          <Field name="message" label="Payload" textarea values={values} errors={errors} onChange={handleChange} />

          <button type="submit" className="nu-btn" disabled={status === 'sending'}>
            {status === 'sending' ? 'Propagating…' : 'Forward pass'}
          </button>

          <p
            ref={statusRef}
            tabIndex={-1}
            role="status"
            aria-live="polite"
            className="nu-meta"
            style={{ marginTop: '1rem', color: status === 'error' ? 'var(--pv-accent-3)' : 'var(--pv-accent)' }}
          >
            {status === 'sent' && 'Signal received. Acknowledgement dispatched.'}
            {status === 'error' && 'Propagation failed — use a direct edge below.'}
          </p>
        </form>

        <div className="nu-node">
          <p className="nu-tag">Direct edges</p>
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
                    gap: '0.8rem',
                    padding: '0.6rem 0',
                    borderBottom: '1px solid var(--pv-border)',
                  }}
                >
                  <i className={social.icon} aria-hidden="true" style={{ width: '1.2rem' }} />
                  <span style={{ fontSize: '0.88rem' }}>{social.label}</span>
                  <span className="nu-meta" style={{ marginLeft: 'auto' }}>
                    {social.handle}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="nu-tag" style={{ marginTop: '1.75rem' }}>
            Host
          </p>
          <p className="nu-body" style={{ marginTop: '0.4rem' }}>
            {profile.location}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Contact;
