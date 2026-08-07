import React, { useCallback, useRef, useState } from 'react';
import { profile, socials } from '../../../data';

/** Signal — same /api/send-email endpoint and payload as every other mode. */

const EMPTY = { firstName: '', lastName: '', email: '', subject: '', message: '' };

const validate = (values) => {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'Required';
  if (!values.lastName.trim()) errors.lastName = 'Required';
  if (!values.email.trim()) errors.email = 'Required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Enter a valid address';
  if (!values.subject.trim()) errors.subject = 'Required';
  if (!values.message.trim()) errors.message = 'Required';
  else if (values.message.trim().length < 10) errors.message = 'A little more, please';
  return errors;
};

const Field = ({ name, label, type = 'text', textarea, values, errors, onChange, autoComplete }) => (
  <div className={`at-field${errors[name] ? ' at-field--invalid' : ''}`}>
    <label htmlFor={`at-${name}`}>{label}</label>
    {textarea ? (
      <textarea
        id={`at-${name}`}
        name={name}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `at-${name}-error` : undefined}
      />
    ) : (
      <input
        id={`at-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={values[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `at-${name}-error` : undefined}
      />
    )}
    {errors[name] && (
      <span className="at-field__error" id={`at-${name}-error`}>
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
        console.error('[atlantis] contact submit failed:', error);
        setStatus('error');
      }
      statusRef.current?.focus();
    },
    [values]
  );

  return (
    <div className="at-page" style={{ textAlign: 'center' }}>
      <div className="pv-container">
        <p className="at-eyebrow">Signal</p>
        <h1 className="at-title" style={{ margin: '1.25rem auto', fontSize: 'clamp(2.2rem,6vw,4.4rem)' }}>
          Send it <strong>up</strong>
        </h1>
        <p className="at-lede" style={{ margin: '0 auto 3rem' }}>
          It surfaces at {profile.email}. Replies within a day.
        </p>

        <div
          style={{
            display: 'grid',
            gap: '1.75rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 21rem), 1fr))',
            alignItems: 'start',
          }}
        >
          <form className="at-bubble at-bubble--soft" onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'grid', gap: '0 1rem', gridTemplateColumns: '1fr 1fr' }}>
              <Field name="firstName" label="First name" autoComplete="given-name" values={values} errors={errors} onChange={handleChange} />
              <Field name="lastName" label="Last name" autoComplete="family-name" values={values} errors={errors} onChange={handleChange} />
            </div>
            <Field name="email" label="Where to surface" type="email" autoComplete="email" values={values} errors={errors} onChange={handleChange} />
            <Field name="subject" label="Subject" values={values} errors={errors} onChange={handleChange} />
            <Field name="message" label="Message" textarea values={values} errors={errors} onChange={handleChange} />

            <button type="submit" className="at-btn" disabled={status === 'sending'}>
              {status === 'sending' ? 'Rising…' : 'Send the signal'}
            </button>

            <p
              ref={statusRef}
              tabIndex={-1}
              role="status"
              aria-live="polite"
              className="at-meta"
              style={{ marginTop: '1rem', color: status === 'error' ? '#ffb0c8' : 'var(--pv-accent)' }}
            >
              {status === 'sent' && 'It surfaced. A confirmation is on its way to you.'}
              {status === 'error' && 'It sank. Try a direct channel instead.'}
            </p>
          </form>

          <div className="at-bubble at-bubble--soft" style={{ textAlign: 'left' }}>
            <p className="at-eyebrow">Other channels</p>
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
                      padding: '0.65rem 0',
                      borderBottom: '1px solid var(--pv-border)',
                    }}
                  >
                    <i className={social.icon} aria-hidden="true" style={{ width: '1.2rem' }} />
                    <span>{social.label}</span>
                    <span className="at-meta" style={{ marginLeft: 'auto' }}>
                      {social.handle}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="at-eyebrow" style={{ marginTop: '1.75rem' }}>
              Home port
            </p>
            <p className="at-body" style={{ marginTop: '0.4rem' }}>
              {profile.location}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
