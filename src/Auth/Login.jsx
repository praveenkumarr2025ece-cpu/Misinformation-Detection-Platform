
import React, { useState } from 'react';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import API from '../api/axios';
import socket from '../api/socket';

const userSchema = z.object({
    email: z.email(),
    password: z.string().min(6)
});

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('error');
    const [loading, setLoading] = useState(false);

    // Password reset states
    const [resetMode, setResetMode] = useState('login');
    const [otp, setOtp] = useState('');
    const [resetToken, setResetToken] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const navigate = useNavigate();

    // LOGIN
    async function handleSubmit(e) {
        e.preventDefault();

        setMessage('');

        const result = userSchema.safeParse({
            email,
            password
        });

        if (!result.success) {
            setMessage(result.error.issues[0].message);
            setMessageType('error');
            return;
        }

        try {
            setLoading(true);

            const response = await API.post('/user/login', {
                email: email.trim().toLowerCase(),
                password
            });

            localStorage.setItem('token', response.data.token);

            localStorage.setItem(
                'user',
                JSON.stringify(response.data.user)
            );

            socket.connect();

            setMessage('Login successful!');
            setMessageType('success');

            navigate('/home');

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Invalid email or password.'
            );
            setMessageType('error');

        } finally {
            setLoading(false);
        }
    }

    // REQUEST OTP
    async function handleForgotPassword(e) {
        e.preventDefault();

        setMessage('');

        const emailResult = z.email().safeParse(email.trim());

        if (!emailResult.success) {
            setMessage('Please enter a valid email address.');
            setMessageType('error');
            return;
        }

        try {
            setLoading(true);

            const response = await API.post(
                '/user/forgot-password',
                {
                    email: email.trim().toLowerCase()
                }
            );

            setMessage(response.data.message);
            setMessageType('success');

            setResetMode('verify');

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to request OTP. Please try again.'
            );
            setMessageType('error');

        } finally {
            setLoading(false);
        }
    }

    // VERIFY OTP
    async function handleVerifyOTP(e) {
        e.preventDefault();

        setMessage('');

        if (!/^\d{6}$/.test(otp)) {
            setMessage('Please enter a valid 6-digit OTP.');
            setMessageType('error');
            return;
        }

        try {
            setLoading(true);

            const response = await API.post(
                '/user/verify-reset-otp',
                {
                    email: email.trim().toLowerCase(),
                    otp
                }
            );

            setResetToken(response.data.resetToken);

            setMessage('OTP verified successfully!');
            setMessageType('success');

            setResetMode('reset');

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Invalid or expired OTP.'
            );
            setMessageType('error');

        } finally {
            setLoading(false);
        }
    }

    // RESET PASSWORD
    async function handleResetPassword(e) {
        e.preventDefault();

        setMessage('');

        if (newPassword.length < 6) {
            setMessage('Password must contain at least 6 characters.');
            setMessageType('error');
            return;
        }

        if (newPassword !== confirmPassword) {
            setMessage('Passwords do not match.');
            setMessageType('error');
            return;
        }

        try {
            setLoading(true);

            const response = await API.post(
                '/user/reset-password',
                {
                    resetToken,
                    newPassword
                }
            );

            setMessage(response.data.message);
            setMessageType('success');

            setPassword('');
            setOtp('');
            setResetToken('');
            setNewPassword('');
            setConfirmPassword('');

            setResetMode('login');

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                'Unable to reset password. Please try again.'
            );
            setMessageType('error');

        } finally {
            setLoading(false);
        }
    }

    // RETURN TO LOGIN
    function backToLogin() {
        setResetMode('login');
        setOtp('');
        setResetToken('');
        setNewPassword('');
        setConfirmPassword('');
        setMessage('');
        setMessageType('error');
    }

    return (
        <div>

            <h2 className="text-xl font-semibold text-center mb-5">
                {resetMode === 'login' && 'Welcome Back!'}

                {resetMode === 'request' && 'Forgot Password?'}

                {resetMode === 'verify' && 'Verify OTP'}

                {resetMode === 'reset' && 'Create New Password'}
            </h2>

            {/* LOGIN FORM */}
            {resetMode === 'login' && (
                <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                >

                    <Input
                        type="email"
                        placeholder="Enter Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <Input
                        type="password"
                        placeholder="Enter Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <div className="text-right">
                        <button
                            type="button"
                            onClick={() => {
                                setMessage('');
                                setResetMode('request');
                            }}
                            className="text-sm text-blue-600 hover:underline"
                        >
                            Forgot Password?
                        </button>
                    </div>

                    {message && (
                        <p className={`text-sm text-center ${
                            messageType === 'success'
                                ? 'text-green-600'
                                : 'text-red-600'
                        }`}>
                            {message}
                        </p>
                    )}

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </Button>

                </form>
            )}

            {/* REQUEST OTP FORM */}
            {resetMode === 'request' && (
                <form
                    onSubmit={handleForgotPassword}
                    className="space-y-4"
                >

                    <p className="text-sm text-gray-500 text-center">
                        Enter your registered email address.
                        We will send you a password reset OTP.
                    </p>

                    <Input
                        type="email"
                        placeholder="Enter Registered Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    {message && (
                        <p className={`text-sm text-center ${
                            messageType === 'success'
                                ? 'text-green-600'
                                : 'text-red-600'
                        }`}>
                            {message}
                        </p>
                    )}

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={loading}
                    >
                        {loading ? 'Sending OTP...' : 'Send OTP'}
                    </Button>

                    <button
                        type="button"
                        onClick={backToLogin}
                        className="w-full text-sm text-blue-600 hover:underline"
                    >
                        Back to Login
                    </button>

                </form>
            )}

            {/* VERIFY OTP FORM */}
            {resetMode === 'verify' && (
                <form
                    onSubmit={handleVerifyOTP}
                    className="space-y-4"
                >

                    <p className="text-sm text-gray-500 text-center">
                        Enter the 6-digit OTP sent to your registered email.
                    </p>

                    <Input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Enter 6-digit OTP"
                        value={otp}
                        onChange={(e) => {
                            setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                        }}
                        required
                    />

                    {message && (
                        <p className={`text-sm text-center ${
                            messageType === 'success'
                                ? 'text-green-600'
                                : 'text-red-600'
                        }`}>
                            {message}
                        </p>
                    )}

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={loading}
                    >
                        {loading ? 'Verifying...' : 'Verify OTP'}
                    </Button>

                    <button
                        type="button"
                        onClick={backToLogin}
                        className="w-full text-sm text-blue-600 hover:underline"
                    >
                        Back to Login
                    </button>

                </form>
            )}

            {/* RESET PASSWORD FORM */}
            {resetMode === 'reset' && (
                <form
                    onSubmit={handleResetPassword}
                    className="space-y-4"
                >

                    <p className="text-sm text-gray-500 text-center">
                        OTP verified! Enter your new password.
                    </p>

                    <Input
                        type="password"
                        placeholder="Enter New Password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                    />

                    <Input
                        type="password"
                        placeholder="Confirm New Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />

                    {message && (
                        <p className={`text-sm text-center ${
                            messageType === 'success'
                                ? 'text-green-600'
                                : 'text-red-600'
                        }`}>
                            {message}
                        </p>
                    )}

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={loading}
                    >
                        {loading ? 'Resetting Password...' : 'Reset Password'}
                    </Button>

                    <button
                        type="button"
                        onClick={backToLogin}
                        className="w-full text-sm text-blue-600 hover:underline"
                    >
                        Back to Login
                    </button>

                </form>
            )}

        </div>
    );
}

export default Login;
