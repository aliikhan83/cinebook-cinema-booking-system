import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  validateEmail,
  validateFullName,
  validatePassword
} from '../services/validation';

export default function AuthPage({ onSuccess }) {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const errs = {};
    if (isRegister) {
      const nameErr = validateFullName(name);
      if (nameErr) errs.name = nameErr;
    }
    const emailErr = validateEmail(email);
    if (emailErr) errs.email = emailErr;

    const passErr = validatePassword(password, isRegister);
    if (passErr) errs.password = passErr;

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setBusy(true);
    try {
      if (isRegister) {
        await register(name.trim(), email.trim().toLowerCase(), password);
      } else {
        await login(email.trim().toLowerCase(), password);
      }
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel auth-box">
      <div className="tabs-row">
        <button
          type="button"
          className={`btn btn-sm ${!isRegister ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => {
            setIsRegister(false);
            setError('');
            setFieldErrors({});
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          className={`btn btn-sm ${isRegister ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => {
            setIsRegister(true);
            setError('');
            setFieldErrors({});
          }}
        >
          Create Account
        </button>
      </div>

      <h2>{isRegister ? 'Create Your CineBook Account' : 'Sign In to CineBook'}</h2>
      {error && <div className="alert alert-error">{error}</div>}

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        {isRegister && (
          <div className="field">
            <label htmlFor="auth-name">Full Name</label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
              }}
              placeholder="e.g. Sarah Jenkins"
            />
            {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
          </div>
        )}

        <div className="field">
          <label htmlFor="auth-email">Email Address</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
            }}
            placeholder="name@gmail.com"
          />
          <span className="field-hint">
            Use a valid email address (@gmail.com, @yahoo.com, @outlook.com, @hotmail.com,
            @icloud.com)
          </span>
          {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
        </div>

        <div className="field">
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
            }}
            placeholder={isRegister ? 'At least 6 chars with a letter & number' : 'Enter password'}
          />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </div>

        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
