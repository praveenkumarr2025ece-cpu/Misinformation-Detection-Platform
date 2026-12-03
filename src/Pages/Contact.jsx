
import { useState } from 'react';

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import API from '../api/axios';

import {
    Send,
    CheckCircle,
    AlertCircle,
    Loader2
} from 'lucide-react';

function Contact() {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');

    const [loading, setLoading] = useState(false);
    const [responseMessage, setResponseMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    // Submit contact form
    const handleSubmit = async (e) => {

        e.preventDefault();

        setResponseMessage('');
        setMessageType('');

        // Validate empty fields
        if (
            !name.trim() ||
            !email.trim() ||
            !subject.trim() ||
            !message.trim()
        ) {
            setMessageType('error');
            setResponseMessage('Please fill in all fields.');
            return;
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            setMessageType('error');
            setResponseMessage('Please enter a valid email address.');
            return;
        }

        try {

            setLoading(true);

            // Send contact details to backend
            const response = await API.post('/contact', {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                subject: subject.trim(),
                message: message.trim()
            });

            console.log('CONTACT API SUCCESS:', response.data);

            // Clear form after successful submission
            setName('');
            setEmail('');
            setSubject('');
            setMessage('');

            setMessageType('success');

            setResponseMessage(
                response.data.message ||
                'Your message has been submitted successfully!'
            );

        } catch (error) {

            console.error(
                'CONTACT API ERROR:',
                error.response?.data || error.message
            );

            setMessageType('error');

            setResponseMessage(
                error.response?.data?.message ||
                'Unable to submit your message. Please try again.'
            );

        } finally {

            setLoading(false);

        }
    };

    return (

        <div className="min-h-screen bg-background p-4 md:p-8">

            <div className="mx-auto max-w-2xl">

                {/* Heading */}
                <div className="mb-8">

                    <h1 className="text-3xl font-bold">
                        Contact Us
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Have questions or suggestions? Send us a message.
                    </p>

                </div>

                {/* Contact Form */}
                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Name */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Your Name
                            </label>

                            <Input
                                type="text"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                maxLength={100}
                                disabled={loading}
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Email Address
                            </label>

                            <Input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                maxLength={150}
                                disabled={loading}
                            />
                        </div>

                        {/* Subject */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Subject
                            </label>

                            <Input
                                type="text"
                                placeholder="Enter message subject"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                maxLength={200}
                                disabled={loading}
                            />
                        </div>

                        {/* Message */}
                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Your Message
                            </label>

                            <textarea
                                placeholder="Enter your message"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                rows={5}
                                maxLength={5000}
                                disabled={loading}
                                className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-ring disabled:opacity-60"
                            />

                            <p className="mt-1 text-right text-xs text-muted-foreground">
                                {message.length}/5000
                            </p>
                        </div>

                        {/* Response Message */}
                        {responseMessage && (

                            <div
                                className={`flex items-start gap-2 rounded-lg p-3 text-sm ${
                                    messageType === 'success'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-red-100 text-red-700'
                                }`}
                            >

                                {messageType === 'success' ? (
                                    <CheckCircle size={18} />
                                ) : (
                                    <AlertCircle size={18} />
                                )}

                                <span>{responseMessage}</span>

                            </div>

                        )}

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full"
                        >

                            {loading ? (
                                <>
                                    <Loader2
                                        size={18}
                                        className="mr-2 animate-spin"
                                    />
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    <Send size={18} className="mr-2" />
                                    Submit Message
                                </>
                            )}

                        </Button>

                    </form>

                </div>

            </div>

        </div>

    );
}

export default Contact;
