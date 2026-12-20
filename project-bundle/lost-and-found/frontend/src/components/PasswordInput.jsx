import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function validatePassword(password = '') {
  const errors = [];
  if (password.length < 8) errors.push('Kam az kam 8 characters hon.');
  if (!/[A-Z]/.test(password)) errors.push('Ek uppercase letter (A-Z) zaroori hai.');
  if (!/[a-z]/.test(password)) errors.push('Ek lowercase letter (a-z) zaroori hai.');
  if (!/[0-9]/.test(password)) errors.push('Ek number (0-9) zaroori hai.');
  if (!/[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\;/]/.test(password)) {
    errors.push('Ek special character (@, #, $, etc.) zaroori hai.');
  }
  return errors;
}

export default function PasswordInput({
  value,
  onChange,
  placeholder = 'Enter password',
  name = 'password',
  showValidation = false,
  autoComplete = 'current-password'
}) {
  const [show, setShow] = useState(false);
  const errors = showValidation && value ? validatePassword(value) : [];

  return (
    <div className="space-y-1.5">
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 pr-10 text-sm text-ink outline-none transition focus:border-sky focus:ring-2 focus:ring-sky/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 transition hover:text-navy dark:text-slate-400 dark:hover:text-white"
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {showValidation && value && errors.length > 0 && (
        <ul className="space-y-0.5 text-xs text-red-600 dark:text-red-400">
          {errors.map((err) => (
            <li key={err}>• {err}</li>
          ))}
        </ul>
      )}
    </div>
  );
}