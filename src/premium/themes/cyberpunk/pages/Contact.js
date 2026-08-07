import React, { useCallback, useRef, useState } from 'react';
import { profile, socials } from '../../../data';
import Window from '../components/Window';

/**
 * Uplink terminal.
 *
 * Posts to the same /api/send-email endpoint the original contact form uses, so
 * both modes deliver to the same inbox with the same payload shape
 * (firstName, lastName, email, subject, message).
 *
 * Validation is client-side and inline, with errors wired through
 * aria-describedby and aria-invalid rather than colour alone.
 */

const EMPTY = { firstName: '', lastName: '', email: '', subject: '', message: '' };

const FIELDS = [
  { name: 'firstName', label: 'First name', type: 'text', autoComplete: 'given-name' },
  { name: 'lastName', label: 'Last name', type: 'text', autoComplete: 'family-name' },
  { name: 'email', label: 'Return address', type: 'email', autoComplete: 'email' },
  { name: 'subject', label: 'Subject', type: 'text', autoComplete: 'off' },
];

const validate = (values) => {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'Required';
  if (!values.lastName.trim()) errors.lastName = 'Required';
  if (!values.email.trim()) errors.email = 'Required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Invalid address';
  if (!values.subject.trim()) errors.subject = 'Required';
  if (!values.message.trim()) errors.message = 'Required';
  else if (values.message.trim().length < 10) errors.message = 'Minimum 10 characters';
  return errors;
};

const Contact = () => {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const statusRef = useRef(null);

  const handleChange = useCallback((event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    // Clear the error as soon as the visitor starts fixing it, rather than
    // making them resubmit to find out whether it is resolved.
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      const found = validate(values);
      setErrors(found);

      if (Object.keys(found).length > 0) {
        const firstInvalid = document.querySelector('[aria-invalid="true"]');
        firstInvalid?.focus();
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
        console.error('[cyberpunk] contact submit failed:', error);
        setStatus('error');
      }
      statusRef.current?.focus();
    },
    [values]
  );

  return (
    <div className="cp-page">
      <div className="pv-container">
        <p className="cp-eyebrow">Secure channel</p>
        <h1 className="cp-title" style={{ margin: '1rem 0 1.5rem', fontSize: 'clamp(2rem,6vw,4rem)' }}>
          <span className="cp-glitch" data-text="Uplink">
            Uplink
          </span>
        </h1>

        <div className="cp-grid cp-grid--split">
          <Window title="Compose transmission" id="TX">
            <form onSubmit={handleSubmit} noValidate>
              <div style={{ display: 'grid', gap: '0 1rem', gridTemplateColumns: '1fr 1fr' }}>
                {FIELDS.slice(0, 2).map((field) => (
                  <div
                    key={field.name}
                    className={`cp-field${errors[field.name] ? ' cp-field--invalid' : ''}`}
                  >
                    <label htmlFor={`cp-${field.name}`}>{field.label}</label>
                    <input
                      id={`cp-${field.name}`}
                      name={field.name}
                      type={field.type}
                      autoComplete={field.autoComplete}
                      value={values[field.name]}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors[field.name])}
                      aria-describedby={errors[field.name] ? `cp-${field.name}-error` : undefined}
                    />
                    {errors[field.name] && (
                      <span className="cp-field__error" id={`cp-${field.name}-error`}>
                        {errors[field.name]}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {FIELDS.slice(2).map((field) => (
                <div
                  key={field.name}
                  className={`cp-field${errors[field.name] ? ' cp-field--invalid' : ''}`}
                >
                  <label htmlFor={`cp-${field.name}`}>{field.label}</label>
                  <input
                    id={`cp-${field.name}`}
                    name={field.name}
                    type={field.type}
                    autoComplete={field.autoComplete}
                    value={values[field.name]}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors[field.name])}
                    aria-describedby={errors[field.name] ? `cp-${field.name}-error` : undefined}
                  />
                  {errors[field.name] && (
                    <span className="cp-field__error" id={`cp-${field.name}-error`}>
                      {errors[field.name]}
                    </span>
                  )}
                </div>
              ))}

              <div className={`cp-field${errors.message ? ' cp-field--invalid' : ''}`}>
                <label htmlFor="cp-message">Payload</label>
                <textarea
                  id="cp-message"
                  name="message"
                  value={values.message}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'cp-message-error' : undefined}
                />
                {errors.message && (
                  <span className="cp-field__error" id="cp-message-error">
                    {errors.message}
                  </span>
                )}
              </div>

              <button type="submit" className="cp-btn" disabled={status === 'sending'}>
                {status === 'sending' ? 'Transmitting…' : 'Transmit'}
              </button>

              <p
                ref={statusRef}
                tabIndex={-1}
                role="status"
                aria-live="polite"
                style={{
                  marginTop: '1rem',
                  fontSize: '0.72rem',
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: status === 'error' ? 'var(--pv-accent-2)' : 'var(--pv-accent)',
                }}
              >
                {status === 'sent' &&
                  `Transmission received. A copy is on its way to ${profile.email}.`}
                {status === 'error' && 'Transmission failed. Try the direct channels instead.'}
              </p>
            </form>
          </Window>

          <Window title="Direct channels" id="RX">
            <ul style={{ display: 'grid', gap: '0.75rem' }}>
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.url}
                    target={social.url.startsWith('http') ? '_blank' : undefined}
                    rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="cp-project__action"
                    style={{ display: 'flex', gap: '0.6rem', textAlign: 'left' }}
                  >
                    <i className={social.icon} aria-hidden="true" />
                    <span>{social.label}</span>
                    <span style={{ marginLeft: 'auto', opacity: 0.6 }}>{social.handle}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div style={{ marginTop: '1.5rem' }}>
              <p className="cp-vital__label">Coordinates</p>
              <p className="cp-body" style={{ marginTop: '0.4rem', fontSize: '0.82rem' }}>
                {profile.location}
              </p>
            </div>
          </Window>
        </div>
      </div>
    </div>
  );
};

export default Contact;
