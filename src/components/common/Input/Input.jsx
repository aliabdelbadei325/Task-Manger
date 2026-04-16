import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import './Input.css';

const Input = ({
    label,
    name,
    type = 'text',
    placeholder,
    value,
    onChange,
    onBlur,
    error,
    success,
    icon,
    disabled = false,
    required = false,
    showPasswordStrength = false,
    className = '',
    ...props
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const isPassword = type === 'password';
    const inputType = isPassword && showPassword ? 'text' : type;

    const getPasswordStrength = (password) => {
        if (!password) return { level: '', score: 0, text: '' };

        let score = 0;
        if (password.length >= 8) score++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
        if (/\d/.test(password)) score++;
        if (/[^a-zA-Z0-9]/.test(password)) score++;

        const levels = ['weak', 'fair', 'good', 'excellent'];
        const texts = ['WEAK', 'FAIR', 'GOOD', 'EXCELLENT'];

        return {
            level: levels[Math.max(0, score - 1)] || 'weak',
            score,
            text: texts[Math.max(0, score - 1)] || 'WEAK'
        };
    };

    const passwordStrength = showPasswordStrength ? getPasswordStrength(value) : null;

    const wrapperClasses = [
        'input-wrapper',
        error ? 'error' : '',
        success ? 'success' : '',
        className
    ].filter(Boolean).join(' ');

    const inputClasses = [
        'input-field',
        !icon ? 'no-icon' : '',
        isPassword ? 'has-right' : ''
    ].filter(Boolean).join(' ');

    return (
        <div className={wrapperClasses}>
            {label && (
                <label htmlFor={name} className="input-label">
                    {label}
                    {required && <span className="text-error"> *</span>}
                </label>
            )}

            <div className="input-container">
                {icon && <span className="input-icon">{icon}</span>}

                <input
                    id={name}
                    name={name}
                    type={inputType}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    onBlur={(e) => {
                        setIsFocused(false);
                        onBlur && onBlur(e);
                    }}
                    onFocus={() => setIsFocused(true)}
                    disabled={disabled}
                    required={required}
                    className={inputClasses}
                    {...props}
                />

                {isPassword && (
                    <div className="input-right-element">
                        <button
                            type="button"
                            className="input-toggle-password"
                            onClick={() => setShowPassword(!showPassword)}
                            tabIndex={-1}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                        </button>
                    </div>
                )}
            </div>

            {error && <span className="input-error">{error}</span>}

            {showPasswordStrength && value && (
                <div className={`password-strength ${passwordStrength.level}`}>
                    <span className="password-strength-label">Security Strength</span>
                    <div className="password-strength-bars">
                        {[1, 2, 3, 4].map((i) => (
                            <div
                                key={i}
                                className={`password-strength-bar ${i <= passwordStrength.score ? 'active' : ''}`}
                            />
                        ))}
                    </div>
                    <span className="password-strength-text">{passwordStrength.text}</span>
                </div>
            )}
        </div>
    );
};

export default Input;
