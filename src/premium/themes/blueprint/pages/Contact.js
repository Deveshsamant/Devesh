import React, { useCallback, useRef, useState } from 'react';
import { profile, socials } from '../../../data';

/** Correspondence — same /api/send-email endpoint and payload as every mode. */

const EMPTY = { firstName: '', lastName: '', email: '', subject: '', message: '' };

const validate = (values) => {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'Required';
  if (!values.lastName.trim()) errors.lastName = 'Required';
  if (!values.email.trim()) errors.email = 'Required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Invalid';
  if (!values.subject.trim()) errors.subject = 'Required';
  if (!values.message.trim()) errors.message = 'Required';
  else if (values.message.trim().length < 10) errors.message = 'Min 10 characters';
  return errors;
};

const Field = ({ name, label, type = 'text', textarea, values, errors, onChange, autoComplete }) => (
  <div className={`bp-field${errors[name] ? ' bp-field--invalid' : ''}`}>
    <label htmlFor={`bp-${name}`}>{label}</label>
    {textarea ? (
      <textarea
        id={`bp-${name}`}
        name={name}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `bp-${name}-error` : undefined}
      />
    ) : (
      <input
        id={`bp-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `bp-${name}-error` : undefined}
      />
    )}
    {errors[name] && (
      <span className="bp-field__error" id={`bp-${name}-error`}>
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
        console.error('[blueprint] contact submit failed:', error);
        setStatus('error');
      }
      statusRef.current?.focus();
    },
    [values]
  );

  return (
    <div className="bp-page">
      <div className="pv-container">
        <p className="bp-label">Sheet A-501 · Correspondence</p>
        <h1 className="bp-title" style={{ margin: '1.25rem 0', fontSize: 'clamp(2rem,6vw,4rem)' }}>
          Raise a <em>query</em>
        </h1>
        <p className="bp-body">Routed to {profile.email}. Response within one working day.</p>

        <div className="bp-grid" style={{ alignItems: 'start' }}>
          <form className="bp-sheet" onSubmit={handleSubmit} noValidate>
            <div className="bp-sheet__body">
              <div style={{ display: 'grid', gap: '0 1rem', gridTemplateColumns: '1fr 1fr' }}>
                <Field name="firstName" label="First name" autoComplete="given-name" values={values} errors={errors} onChange={handleChange} />
                <Field name="lastName" label="Last name" autoComplete="family-name" values={values} errors={errors} onChange={handleChange} />
              </div>
              <Field name="email" label="Reply to" type="email" autoComplete="email" values={values} errors={errors} onChange={handleChange} />
              <Field name="subject" label="Subject" values={values} errors={errors} onChange={handleChange} />
              <Field name="message" label="Query" textarea values={values} errors={errors} onChange={handleChange} />

              <button type="submit" className="bp-btn" disabled={status === 'sending'}>
                {status === 'sending' ? 'Issuing…' : 'Issue query'}
              </button>

              <p
                ref={statusRef}
                tabIndex={-1}
                role="status"
                aria-live="polite"
                className="bp-dim"
                style={{ marginTop: '1rem', color: status === 'error' ? 'var(--pv-accent-3)' : 'var(--pv-accent)' }}
              >
                {status === 'sent' && 'Received — acknowledgement issued to you.'}
                {status === 'error' && 'Transmission failed — use a direct channel.'}
              </p>
            </div>
            <div className="bp-sheet__block">
              <strong>RFI-001</strong>
              <span>Request for information</span>
            </div>
          </form>

          <div className="bp-sheet">
            <div className="bp-sheet__body">
              <p className="bp-label">Distribution list</p>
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
                      <span style={{ fontSize: '0.86rem' }}>{social.label}</span>
                      <span className="bp-dim" style={{ marginLeft: 'auto' }}>
                        {social.handle}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="bp-label" style={{ marginTop: '1.5rem' }}>
                Site address
              </p>
              <p className="bp-body" style={{ marginTop: '0.4rem' }}>
                {profile.location}
              </p>
            </div>
            <div className="bp-sheet__block">
              <strong>A-501</strong>
              <span>Distribution</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
