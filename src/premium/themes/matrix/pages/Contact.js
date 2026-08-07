import React, { useCallback, useRef, useState } from 'react';
import { profile, socials } from '../../../data';

/** connect — same /api/send-email endpoint and payload as every other mode. */

const EMPTY = { firstName: '', lastName: '', email: '', subject: '', message: '' };

const validate = (values) => {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'required';
  if (!values.lastName.trim()) errors.lastName = 'required';
  if (!values.email.trim()) errors.email = 'required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'malformed address';
  if (!values.subject.trim()) errors.subject = 'required';
  if (!values.message.trim()) errors.message = 'required';
  else if (values.message.trim().length < 10) errors.message = 'min 10 chars';
  return errors;
};

const Field = ({ name, label, type = 'text', textarea, values, errors, onChange, autoComplete }) => (
  <div className={`mx-field${errors[name] ? ' mx-field--invalid' : ''}`}>
    <label htmlFor={`mx-${name}`}>{label}</label>
    {textarea ? (
      <textarea
        id={`mx-${name}`}
        name={name}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `mx-${name}-error` : undefined}
      />
    ) : (
      <input
        id={`mx-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `mx-${name}-error` : undefined}
      />
    )}
    {errors[name] && (
      <span className="mx-field__error" id={`mx-${name}-error`}>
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
        console.error('[matrix] contact submit failed:', error);
        setStatus('error');
      }
      statusRef.current?.focus();
    },
    [values]
  );

  return (
    <div className="mx-page">
      <div className="pv-container">
        <p className="mx-prompt">
          <span>connect --to {profile.email}</span>
        </p>
        <h1 className="mx-title" style={{ margin: '1rem 0', fontSize: 'clamp(1.7rem,5vw,3.4rem)' }}>
          open <em>channel</em>
        </h1>

        <div
          style={{
            display: 'grid',
            gap: '2rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 19rem), 1fr))',
            marginTop: '2rem',
            alignItems: 'start',
          }}
        >
          <form onSubmit={handleSubmit} noValidate className="mx-out">
            <div style={{ display: 'grid', gap: '0 1rem', gridTemplateColumns: '1fr 1fr' }}>
              <Field name="firstName" label="first_name" autoComplete="given-name" values={values} errors={errors} onChange={handleChange} />
              <Field name="lastName" label="last_name" autoComplete="family-name" values={values} errors={errors} onChange={handleChange} />
            </div>
            <Field name="email" label="reply_to" type="email" autoComplete="email" values={values} errors={errors} onChange={handleChange} />
            <Field name="subject" label="subject" values={values} errors={errors} onChange={handleChange} />
            <Field name="message" label="body" textarea values={values} errors={errors} onChange={handleChange} />

            <button type="submit" className="mx-btn" disabled={status === 'sending'}>
              {status === 'sending' ? 'sending...' : 'send'}
            </button>

            <p
              ref={statusRef}
              tabIndex={-1}
              role="status"
              aria-live="polite"
              className="mx-dim"
              style={{ marginTop: '1rem', color: status === 'error' ? 'var(--pv-accent-3)' : 'var(--pv-accent)' }}
            >
              {status === 'sent' && '200 OK — message delivered, confirmation dispatched.'}
              {status === 'error' && '500 — delivery failed, use a direct channel.'}
            </p>
          </form>

          <div className="mx-out">
            <p style={{ color: 'var(--pv-accent)', fontSize: '0.8rem' }}>cat contacts</p>
            <ul style={{ marginTop: '0.75rem', display: 'grid', gap: '0.45rem' }}>
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.url}
                    target={social.url.startsWith('http') ? '_blank' : undefined}
                    rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                    style={{ display: 'flex', gap: '0.75rem', fontSize: '0.78rem' }}
                  >
                    <span style={{ color: 'var(--pv-accent)', minWidth: '5.5rem' }}>
                      {social.label.toLowerCase()}
                    </span>
                    <span className="mx-dim">{social.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mx-dim" style={{ marginTop: '1.25rem' }}>
              LOCATION={profile.location}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
