
import { useState, useEffect } from 'react';

import {
    User,
    Mail,
    Bell,
    Moon,
    Sun,
    Save,
    RotateCcw,
    Settings as SettingsIcon,
    CheckCircle,
    AlertCircle,
    Loader2
} from 'lucide-react';

import API from '../api/axios';

function Settings() {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');

    const [notifications, setNotifications] = useState(true);
    const [darkMode, setDarkMode] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    const [savedSettings, setSavedSettings] = useState(null);

    // Load profile and preferences from backend.
    useEffect(() => {

        const loadSettings = async () => {

            try {

                setLoading(true);

                // Get JWT token from localStorage.
                const token = localStorage.getItem('token');

                if (!token) {
                    throw new Error('Please login first.');
                }

                // Authentication headers.
                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                };

                // Fetch profile and settings.
                const [profileResponse, settingsResponse] =
                    await Promise.all([
                        API.get('/user/profile', config),
                        API.get('/user/settings', config)
                    ]);

                const profile = profileResponse.data.data;
                const preferences = settingsResponse.data.data;

                setName(profile.name || '');
                setEmail(profile.email || '');

                setNotifications(
                    preferences.notifications ?? true
                );

                setDarkMode(
                    preferences.darkMode ?? false
                );

                setSavedSettings({
                    name: profile.name || '',
                    email: profile.email || '',
                    notifications: preferences.notifications ?? true,
                    darkMode: preferences.darkMode ?? false
                });

            } catch (error) {

                console.error('Settings loading error:', error);

                setMessageType('error');

                setMessage(
                    error.response?.data?.message ||
                    error.message ||
                    'Unable to load settings.'
                );

            } finally {

                setLoading(false);

            }
        };

        loadSettings();

    }, []);

    // Apply dark mode.
    useEffect(() => {

        document.documentElement.classList.toggle(
            'dark',
            darkMode
        );

        localStorage.setItem(
            'darkMode',
            String(darkMode)
        );

    }, [darkMode]);

    // Save profile and preferences.
    const handleSave = async (e) => {

        e.preventDefault();

        setMessage('');
        setMessageType('');

        if (!name.trim() || !email.trim()) {

            setMessageType('error');
            setMessage('Please enter your name and email.');

            return;
        }

        try {

            setSaving(true);

            const token = localStorage.getItem('token');

            if (!token) {
                throw new Error('Please login first.');
            }

            // Authentication headers.
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            // Update profile.
            await API.put('/user/profile', {
                name: name.trim(),
                email: email.trim()
            }, config);

            // Update preferences.
            await API.put('/user/settings', {
                notifications,
                darkMode
            }, config);

            // Update localStorage for existing frontend components.
            const existingUser = JSON.parse(
                localStorage.getItem('registeredUser') || '{}'
            );

            localStorage.setItem(
                'registeredUser',
                JSON.stringify({
                    ...existingUser,
                    name: name.trim(),
                    email: email.trim()
                })
            );

            localStorage.setItem(
                'notifications',
                String(notifications)
            );

            localStorage.setItem(
                'darkMode',
                String(darkMode)
            );

            // Update saved values.
            setSavedSettings({
                name: name.trim(),
                email: email.trim(),
                notifications,
                darkMode
            });

            setMessageType('success');
            setMessage('Settings saved successfully!');

        } catch (error) {

            console.error('Settings save error:', error);

            setMessageType('error');

            setMessage(
                error.response?.data?.message ||
                error.message ||
                'Unable to save settings. Please try again.'
            );

        } finally {

            setSaving(false);

        }
    };

    // Reset to last saved values.
    function handleReset() {

        if (!savedSettings) return;

        setName(savedSettings.name);
        setEmail(savedSettings.email);

        setNotifications(savedSettings.notifications);
        setDarkMode(savedSettings.darkMode);

        setMessage('');
        setMessageType('');
    }

    // Loading screen.
    if (loading) {

        return (

            <main className="flex min-h-screen items-center justify-center bg-background text-foreground">

                <div className="flex items-center gap-3 text-muted-foreground">

                    <Loader2 size={22} className="animate-spin" />

                    Loading your settings...

                </div>

            </main>
        );
    }

    return (

        <main className="min-h-screen min-w-0 flex-1 overflow-x-hidden bg-background p-4 text-foreground md:p-8">

            {/* Page Header */}
            <div className="mb-8 flex items-center gap-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    <SettingsIcon size={24} />
                </div>

                <div className="min-w-0">

                    <h1 className="text-2xl font-bold">
                        Settings
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage your TruthLens account and workspace preferences.
                    </p>

                </div>

            </div>

            <form
                onSubmit={handleSave}
                className="max-w-3xl space-y-6"
            >

                {/* Profile Information */}
                <section className="rounded-xl border border-border bg-card p-5 shadow-sm md:p-6">

                    <div className="mb-6 flex items-center gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                            <User size={21} />
                        </div>

                        <div>

                            <h2 className="text-lg font-semibold">
                                Profile Information
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Update your personal account details.
                            </p>

                        </div>

                    </div>

                    {/* User Avatar */}
                    <div className="mb-6 flex items-center gap-4">

                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white">
                            {name.trim().charAt(0).toUpperCase() || 'U'}
                        </div>

                        <div className="min-w-0">

                            <h3 className="break-words font-semibold">
                                {name || 'Your Name'}
                            </h3>

                            <p className="break-all text-sm text-muted-foreground">
                                {email || 'Your email address'}
                            </p>

                        </div>

                    </div>

                    {/* Name Input */}
                    <div className="mb-5">

                        <label
                            htmlFor="settings-name"
                            className="mb-2 flex items-center gap-2 text-sm font-medium"
                        >
                            <User size={17} className="text-muted-foreground" />
                            Full Name
                        </label>

                        <input
                            id="settings-name"
                            type="text"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                setMessage('');
                            }}
                            placeholder="Enter your name"
                            required
                            className="block h-12 w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-blue-500"
                        />

                    </div>

                    {/* Email Input */}
                    <div>

                        <label
                            htmlFor="settings-email"
                            className="mb-2 flex items-center gap-2 text-sm font-medium"
                        >
                            <Mail size={17} className="text-muted-foreground" />
                            Email Address
                        </label>

                        <input
                            id="settings-email"
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setMessage('');
                            }}
                            placeholder="Enter your email"
                            required
                            className="block h-12 w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-blue-500"
                        />

                    </div>

                </section>

                {/* Application Preferences */}
                <section className="rounded-xl border border-border bg-card p-5 shadow-sm md:p-6">

                    <div className="mb-5 flex items-center gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                            <SettingsIcon size={21} />
                        </div>

                        <div>

                            <h2 className="text-lg font-semibold">
                                Application Preferences
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                Customize how TruthLens works.
                            </p>

                        </div>

                    </div>

                    {/* Notification Preference */}
                    <div className="flex min-w-0 items-center justify-between gap-4 border-b border-border py-5">

                        <div className="flex min-w-0 items-center gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                                <Bell size={20} className="text-muted-foreground" />
                            </div>

                            <div className="min-w-0">

                                <h3 className="font-medium">
                                    Notifications
                                </h3>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Enable or disable notification preferences.
                                </p>

                            </div>

                        </div>

                        <button
                            type="button"
                            role="switch"
                            aria-checked={notifications}
                            aria-label="Notifications"
                            onClick={() => {
                                setNotifications(!notifications);
                                setMessage('');
                            }}
                            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                                notifications
                                    ? 'bg-blue-600'
                                    : 'bg-gray-300 dark:bg-gray-600'
                            }`}
                        >

                            <span
                                className={`absolute left-0 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                                    notifications
                                        ? 'translate-x-6'
                                        : 'translate-x-1'
                                }`}
                            />

                        </button>

                    </div>

                    {/* Dark Mode Preference */}
                    <div className="flex min-w-0 items-center justify-between gap-4 py-5">

                        <div className="flex min-w-0 items-center gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">

                                {darkMode ? (
                                    <Moon size={20} className="text-muted-foreground" />
                                ) : (
                                    <Sun size={20} className="text-muted-foreground" />
                                )}

                            </div>

                            <div className="min-w-0">

                                <h3 className="font-medium">
                                    Dark Mode
                                </h3>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Switch between light and dark appearance.
                                </p>

                            </div>

                        </div>

                        <button
                            type="button"
                            role="switch"
                            aria-checked={darkMode}
                            aria-label="Dark mode"
                            onClick={() => {
                                setDarkMode(!darkMode);
                                setMessage('');
                            }}
                            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                                darkMode
                                    ? 'bg-blue-600'
                                    : 'bg-gray-300 dark:bg-gray-600'
                            }`}
                        >

                            <span
                                className={`absolute left-0 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                                    darkMode
                                        ? 'translate-x-6'
                                        : 'translate-x-1'
                                }`}
                            />

                        </button>

                    </div>

                </section>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3">

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >

                        {saving ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save size={18} />
                                Save Settings
                            </>
                        )}

                    </button>

                    <button
                        type="button"
                        onClick={handleReset}
                        disabled={saving || !savedSettings}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-border bg-card px-6 font-semibold text-foreground transition hover:bg-muted"
                    >
                        <RotateCcw size={18} />
                        Reset
                    </button>

                </div>

                {/* Response Message */}
                {message && (

                    <div
                        role="status"
                        className={`flex items-center gap-3 rounded-lg border p-4 text-sm font-medium ${
                            messageType === 'success'
                                ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300'
                                : 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300'
                        }`}
                    >

                        {messageType === 'success' ? (
                            <CheckCircle size={20} className="shrink-0" />
                        ) : (
                            <AlertCircle size={20} className="shrink-0" />
                        )}

                        <span>{message}</span>

                    </div>

                )}

            </form>

        </main>

    );
}

export default Settings;
