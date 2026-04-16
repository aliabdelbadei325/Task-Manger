import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiShield, FiZap, FiCheckSquare } from 'react-icons/fi';
import { FaGoogle, FaGithub } from 'react-icons/fa';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import './Auth.css';

import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';

// Password Strength Bar Component
const PasswordStrengthBar = ({ password }) => {
    const getStrength = () => {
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

    const strength = getStrength();

    return (
        <div className={`password-strength ${strength.level}`}>
            <span className="password-strength-label">SECURITY STRENGTH</span>
            <div className="password-strength-bars">
                {[1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className={`password-strength-bar ${i <= strength.score ? 'active' : ''}`}
                    />
                ))}
            </div>
            <span className="password-strength-text">{strength.text}</span>
        </div>
    );
};

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        agreeTerms: false
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Clear error when user types
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Full name is required';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        if (!formData.agreeTerms) {
            newErrors.agreeTerms = 'You must agree to the terms';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setLoading(true);

        try {
            const { fullName, email, password } = formData;
            await register({ fullName, email, password });

            toast.success('Registration successful! Please login.');
            navigate('/login');
        } catch (error) {
            console.error('Registration error:', error);
            const message = error.data?.message || 'Registration failed. Please try again.';
            setErrors({ submit: message });
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    const handleOAuth = (provider) => {
        // TODO: Implement OAuth
        console.log(`OAuth with ${provider}`);
    };

    return (
        <div className="auth-page">
            {/* Left Panel - Marketing Content */}
            <div className="auth-left">
                <div>
                    <div className="auth-brand">
                        <div className="auth-brand-icon">
                            <FiCheckSquare />
                        </div>
                        <span className="auth-brand-name">Taskflow.</span>
                    </div>

                    <div className="auth-badge">
                        <span className="auth-badge-dot" />
                        NEW: WORKFLOW AUTOMATIONS
                    </div>
                </div>

                <div className="auth-hero">
                    <h1>
                        Manage<br />
                        tasks<br />
                        <span>with ease.</span>
                    </h1>
                    <p className="auth-hero-text">
                        The premium operating system for modern teams.
                        Streamline projects, hit deadlines, and scale without the chaos.
                    </p>

                    <div className="auth-features">
                        <div className="auth-feature">
                            <div className="auth-feature-icon">
                                <FiZap />
                            </div>
                            <div className="auth-feature-content">
                                <h3>Lightning Fast Setup</h3>
                                <p>Import your existing tasks from any platform in seconds.</p>
                            </div>
                        </div>

                        <div className="auth-feature">
                            <div className="auth-feature-icon">
                                <FiShield />
                            </div>
                            <div className="auth-feature-content">
                                <h3>Enterprise Security</h3>
                                <p>Bank-grade encryption for all your sensitive project data.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="auth-footer">
                    <span className="auth-footer-text">© 2024 TASKFLOW INC.</span>
                    <div className="auth-footer-links">
                        <a href="#">PRIVACY</a>
                        <a href="#">SECURITY</a>
                        <a href="#">STATUS</a>
                    </div>
                </div>
            </div>

            {/* Right Panel - Registration Form */}
            <div className="auth-right">
                <div className="auth-mobile-header">
                    <div className="auth-brand">
                        <div className="auth-brand-icon">
                            <FiCheckSquare />
                        </div>
                        <span className="auth-brand-name">Taskflow.</span>
                    </div>
                    <div className="auth-mobile-link">
                        Already have an account?
                        <Link to="/login">Sign In</Link>
                    </div>
                </div>

                <div className="auth-form-container">
                    <div className="auth-form-header">
                        <h2>Get started for free</h2>
                        <p>Join 20k+ professionals managing their work with Taskflow.</p>
                    </div>

                    <div className="auth-oauth">
                        <button
                            type="button"
                            className="auth-oauth-btn"
                            onClick={() => handleOAuth('google')}
                        >
                            <FaGoogle />
                            Google
                        </button>
                        <button
                            type="button"
                            className="auth-oauth-btn"
                            onClick={() => handleOAuth('github')}
                        >
                            <FaGithub />
                            GitHub
                        </button>
                    </div>

                    <div className="auth-divider">
                        <div className="auth-divider-line" />
                        <span className="auth-divider-text">Or sign up with email</span>
                        <div className="auth-divider-line" />
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <Input
                            label="Full Name"
                            name="fullName"
                            type="text"
                            placeholder="e.g. Alex Johnson"
                            icon={<FiUser />}
                            value={formData.fullName}
                            onChange={handleChange}
                            error={errors.fullName}
                        />

                        <Input
                            label="Email Address"
                            name="email"
                            type="email"
                            placeholder="name@company.com"
                            icon={<FiMail />}
                            value={formData.email}
                            onChange={handleChange}
                            error={errors.email}
                        />

                        <div className="auth-form-row">
                            <Input
                                label="Password"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                icon={<FiLock />}
                                value={formData.password}
                                onChange={handleChange}
                                error={errors.password}
                            />

                            <Input
                                label="Confirm"
                                name="confirmPassword"
                                type="password"
                                placeholder="••••••••"
                                icon={<FiShield />}
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                error={errors.confirmPassword}
                            />
                        </div>

                        <Input
                            name="passwordStrength"
                            type="password"
                            value={formData.password}
                            showPasswordStrength={true}
                            style={{ display: 'none' }}
                            onChange={() => { }}
                        />

                        <div style={{ marginTop: '-1rem' }}>
                            <Input
                                name="password-strength-display"
                                value={formData.password}
                                showPasswordStrength={true}
                                onChange={() => { }}
                                style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}
                            />
                            {formData.password && (
                                <PasswordStrengthBar password={formData.password} />
                            )}
                        </div>

                        <label className="auth-checkbox">
                            <input
                                type="checkbox"
                                name="agreeTerms"
                                checked={formData.agreeTerms}
                                onChange={handleChange}
                            />
                            <span>
                                I agree to the <a href="#">Terms of Service</a> and acknowledge the{' '}
                                <a href="#">Privacy Policy</a>.
                            </span>
                        </label>
                        {errors.agreeTerms && (
                            <span className="input-error" style={{ marginTop: '-0.5rem' }}>
                                {errors.agreeTerms}
                            </span>
                        )}

                        <div className="auth-submit">
                            <Button
                                type="submit"
                                variant="primary"
                                fullWidth
                                loading={loading}
                                size="lg"
                            >
                                Create Workspace
                            </Button>
                        </div>

                        {errors.submit && (
                            <p className="input-error text-center">{errors.submit}</p>
                        )}
                    </form>

                    <p className="auth-recaptcha">
                        Protected by reCAPTCHA and Subject to Google{' '}
                        <a href="#">Privacy Policy</a>.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;

