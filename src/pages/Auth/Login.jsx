import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiCheckSquare } from 'react-icons/fi';
import { FaGoogle, FaGithub } from 'react-icons/fa';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import './Auth.css';

// Decorative plant image placeholder
const PlantImage = () => (
    <svg viewBox="0 0 200 250" fill="none" style={{ width: '100%', height: '100%' }}>
        <rect width="200" height="250" fill="#fef3e2" />
        <ellipse cx="100" cy="220" rx="40" ry="15" fill="#e8d4c0" />
        <path d="M100 220 L100 150" stroke="#2f4f2f" strokeWidth="4" />
        <ellipse cx="100" cy="100" rx="60" ry="70" fill="#228b22" opacity="0.3" />
        <path d="M100 150 Q60 100 80 60" stroke="#228b22" strokeWidth="3" fill="none" />
        <path d="M100 150 Q140 100 120 60" stroke="#228b22" strokeWidth="3" fill="none" />
        <path d="M100 130 Q50 80 70 40" stroke="#2d5a2d" strokeWidth="2" fill="none" />
        <path d="M100 130 Q150 80 130 40" stroke="#2d5a2d" strokeWidth="2" fill="none" />
        <ellipse cx="75" cy="55" rx="25" ry="35" fill="#228b22" />
        <ellipse cx="125" cy="55" rx="25" ry="35" fill="#228b22" />
        <ellipse cx="65" cy="35" rx="20" ry="30" fill="#2d5a2d" />
        <ellipse cx="135" cy="35" rx="20" ry="30" fill="#2d5a2d" />
    </svg>
);

import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        rememberMe: false
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setLoading(true);

        try {
            const { email, password } = formData;
            await login(email, password);

            toast.success('Login successful!');
            navigate('/dashboard');
        } catch (error) {
            console.error('Login error:', error);
            const message = error.data?.message || 'Invalid email or password';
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
            {/* Left Panel - Decorative */}
            <div className="auth-left">
                <div className="auth-brand">
                    <div className="auth-brand-icon">
                        <FiCheckSquare />
                    </div>
                    <span className="auth-brand-name">TaskFlow</span>
                </div>

                <div className="auth-decorative">
                    <div className="auth-decorative-image">
                        <PlantImage />
                    </div>

                    <div className="auth-decorative-content">
                        <h2>
                            Streamline your<br />
                            <span>workflow</span> with precision.
                        </h2>
                        <p>
                            Experience the next generation of task management.
                            Built for performance and designed for clarity.
                        </p>

                        <div className="auth-trust-badge">
                            <div className="auth-trust-dots">
                                <span className="auth-trust-dot" />
                                <span className="auth-trust-dot" />
                                <span className="auth-trust-dot" />
                            </div>
                            TRUSTED BY 2K+ TEAMS
                        </div>
                    </div>
                </div>

                <div className="auth-footer">
                    <span className="auth-footer-text">
                        © 2024 TaskFlow. Engineered for high-performance teams.
                    </span>
                </div>
            </div>

            {/* Right Panel - Login Form */}
            <div className="auth-right">
                <div className="auth-mobile-header">
                    <div className="auth-brand">
                        <div className="auth-brand-icon">
                            <FiCheckSquare />
                        </div>
                        <span className="auth-brand-name">TaskFlow</span>
                    </div>
                    <div className="auth-mobile-link">
                        New to TaskFlow?
                        <Link to="/register">Create Account</Link>
                    </div>
                </div>

                <div className="auth-form-container">
                    <div className="auth-form-header">
                        <h2>Welcome back</h2>
                        <p>Log in to your workspace to continue.</p>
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
                        <span className="auth-divider-text">Or email login</span>
                        <div className="auth-divider-line" />
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <Input
                            label="Work Email"
                            name="email"
                            type="email"
                            placeholder="name@company.com"
                            icon={<FiMail />}
                            value={formData.email}
                            onChange={handleChange}
                            error={errors.email}
                        />

                        <div className="auth-forgot">
                            <Input
                                label="Password"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                icon={<FiLock />}
                                value={formData.password}
                                onChange={handleChange}
                                error={errors.password}
                                style={{ flex: 1 }}
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-0.5rem' }}>
                            <Link to="/forgot-password" className="auth-forgot-link">
                                Forgot?
                            </Link>
                        </div>

                        <label className="auth-checkbox">
                            <input
                                type="checkbox"
                                name="rememberMe"
                                checked={formData.rememberMe}
                                onChange={handleChange}
                            />
                            <span>Keep me logged in</span>
                        </label>

                        <div className="auth-submit">
                            <Button
                                type="submit"
                                variant="primary"
                                fullWidth
                                loading={loading}
                                size="lg"
                            >
                                Log in to TaskFlow
                            </Button>
                        </div>

                        {errors.submit && (
                            <p className="input-error text-center">{errors.submit}</p>
                        )}
                    </form>

                    <div className="auth-form-footer">
                        <p>
                            Securely log in to your account. By continuing you agree to our{' '}
                            <a href="#">Terms</a> & <a href="#">Privacy Policy</a>.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
