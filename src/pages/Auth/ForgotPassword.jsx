import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiCheckSquare, FiArrowLeft } from 'react-icons/fi';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import './Auth.css';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email.trim()) {
            setError('Email is required');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError('Please enter a valid email');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // TODO: Implement API call
            console.log('Reset password for:', email);

            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));

            setSuccess(true);
        } catch (error) {
            console.error('Reset password error:', error);
            setError('Failed to send reset email. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            {/* Left Panel */}
            <div className="auth-left">
                <div className="auth-brand">
                    <div className="auth-brand-icon">
                        <FiCheckSquare />
                    </div>
                    <span className="auth-brand-name">TaskFlow</span>
                </div>

                <div className="auth-hero">
                    <h1>
                        Reset your<br />
                        <span>password.</span>
                    </h1>
                    <p className="auth-hero-text">
                        Don't worry, it happens to the best of us.
                        Enter your email and we'll send you a reset link.
                    </p>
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

            {/* Right Panel */}
            <div className="auth-right">
                <div className="auth-mobile-header">
                    <div className="auth-brand">
                        <div className="auth-brand-icon">
                            <FiCheckSquare />
                        </div>
                        <span className="auth-brand-name">TaskFlow</span>
                    </div>
                    <div className="auth-mobile-link">
                        Remember your password?
                        <Link to="/login">Sign In</Link>
                    </div>
                </div>

                <div className="auth-form-container">
                    {success ? (
                        <div className="auth-form-header" style={{ textAlign: 'center' }}>
                            <div style={{
                                width: 80,
                                height: 80,
                                background: 'var(--accent-gradient)',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto var(--space-6)'
                            }}>
                                <FiMail size={36} color="white" />
                            </div>
                            <h2>Check your email</h2>
                            <p>
                                We've sent a password reset link to<br />
                                <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>
                            </p>
                            <div style={{ marginTop: 'var(--space-8)' }}>
                                <Link to="/login" className="auth-forgot-link">
                                    <FiArrowLeft style={{ marginRight: 'var(--space-2)' }} />
                                    Back to login
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="auth-form-header">
                                <h2>Forgot password?</h2>
                                <p>No worries, we'll send you reset instructions.</p>
                            </div>

                            <form className="auth-form" onSubmit={handleSubmit}>
                                <Input
                                    label="Email Address"
                                    name="email"
                                    type="email"
                                    placeholder="name@company.com"
                                    icon={<FiMail />}
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        setError('');
                                    }}
                                    error={error}
                                />

                                <div className="auth-submit">
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        fullWidth
                                        loading={loading}
                                        size="lg"
                                    >
                                        Send Reset Link
                                    </Button>
                                </div>
                            </form>

                            <div className="auth-form-footer" style={{ marginTop: 'var(--space-8)' }}>
                                <Link to="/login" className="auth-forgot-link">
                                    <FiArrowLeft style={{ marginRight: 'var(--space-2)', verticalAlign: 'middle' }} />
                                    Back to login
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
