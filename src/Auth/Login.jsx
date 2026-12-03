
import React, { useState } from 'react';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import API from '../api/axios';

const userSchema = z.object({
    email: z.email(),
    password: z.string().min(6)
});

function Login() {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();

        setMessage('');

        // Step 1: Validate input
        const result = userSchema.safeParse({
            email,
            password
        });

        if (!result.success) {
            setMessage(result.error.issues[0].message);
            return;
        }

        try {
            setLoading(true);

            // Step 2: Send login request to backend
            const response = await API.post('/user/login', {
                email: email.trim().toLowerCase(),
                password
            });

            // Step 3: Store JWT token
            localStorage.setItem('token', response.data.token);

            // Step 4: Store user information
            localStorage.setItem(
                'user',
                JSON.stringify(response.data.user)
            );

            setMessage('Login successful!');

            // Step 5: Navigate to dashboard
            navigate('/home');

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                'Invalid email or password.'
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <div>

            <h2 className="text-xl font-semibold text-center mb-5">
                Welcome Back!
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">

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

                {message && (
                    <p className="text-sm text-center text-red-600">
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

        </div>
    );
}

export default Login;
