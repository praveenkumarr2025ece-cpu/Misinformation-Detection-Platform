
import { useEffect, useState } from 'react';

import API from '../api/axios';

import {
    Mail,
    User,
    Clock,
    CheckCircle,
    AlertCircle,
    Trash2,
    RefreshCw,
    MessageSquare,
    Eye,
    X
} from 'lucide-react';

function getAuthConfig() {
    const token = localStorage.getItem('token');

    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };
}

function AdminContacts() {

    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedContact, setSelectedContact] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    // Fetch all contact messages
    const fetchContacts = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await API.get(
                '/contact',
                getAuthConfig()
            );

            setContacts(response.data.data || []);

        } catch (error) {
            console.error(
                'FETCH CONTACTS ERROR:',
                error.response?.data || error.message
            );

            setError(
                error.response?.data?.message ||
                'Unable to load contact messages.'
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContacts();
    }, []);

    // Update contact status
    const handleStatusUpdate = async (contact) => {

        const newStatus =
            contact.status === 'Pending'
                ? 'Resolved'
                : 'Pending';

        try {
            setUpdatingId(contact._id);

            const response = await API.put(
                `/contact/${contact._id}/status`,
                { status: newStatus },
                getAuthConfig()
            );

            if (response.data.success) {

                setContacts(previous =>
                    previous.map(item =>
                        item._id === contact._id
                            ? response.data.data
                            : item
                    )
                );

                if (selectedContact?._id === contact._id) {
                    setSelectedContact(response.data.data);
                }
            }

        } catch (error) {
            console.error(
                'UPDATE CONTACT ERROR:',
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                'Unable to update contact status.'
            );

        } finally {
            setUpdatingId(null);
        }
    };

    // Delete contact message
    const handleDelete = async (contactId) => {

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this contact message?'
        );

        if (!confirmDelete) return;

        try {
            await API.delete(
                `/contact/${contactId}`,
                getAuthConfig()
            );

            setContacts(previous =>
                previous.filter(item => item._id !== contactId)
            );

            if (selectedContact?._id === contactId) {
                setSelectedContact(null);
            }

        } catch (error) {
            console.error(
                'DELETE CONTACT ERROR:',
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                'Unable to delete contact message.'
            );
        }
    };

    const pendingCount = contacts.filter(
        contact => contact.status === 'Pending'
    ).length;

    const resolvedCount = contacts.filter(
        contact => contact.status === 'Resolved'
    ).length;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">

            {/* Header */}
            <div className="max-w-7xl mx-auto">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                            Contact Messages
                        </h1>

                        <p className="text-slate-500 dark:text-slate-400 mt-2">
                            Manage messages submitted by users.
                        </p>
                    </div>

                    <button
                        onClick={fetchContacts}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border dark:border-slate-800">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">
                                    Total Messages
                                </p>
                                <h2 className="text-3xl font-bold mt-2 text-slate-900 dark:text-white">
                                    {contacts.length}
                                </h2>
                            </div>

                            <MessageSquare className="text-blue-500" size={30} />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border dark:border-slate-800">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">
                                    Pending
                                </p>
                                <h2 className="text-3xl font-bold mt-2 text-orange-500">
                                    {pendingCount}
                                </h2>
                            </div>

                            <AlertCircle className="text-orange-500" size={30} />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border dark:border-slate-800">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">
                                    Resolved
                                </p>
                                <h2 className="text-3xl font-bold mt-2 text-green-500">
                                    {resolvedCount}
                                </h2>
                            </div>

                            <CheckCircle className="text-green-500" size={30} />
                        </div>
                    </div>

                </div>

                {/* Contact Messages */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border dark:border-slate-800 overflow-hidden">

                    <div className="p-5 border-b dark:border-slate-800">
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                            All Messages
                        </h2>
                    </div>

                    {loading ? (

                        <div className="p-12 text-center text-slate-500">
                            Loading contact messages...
                        </div>

                    ) : error ? (

                        <div className="p-10 text-center">
                            <p className="text-red-500 mb-4">
                                {error}
                            </p>

                            <button
                                onClick={fetchContacts}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                            >
                                Try Again
                            </button>
                        </div>

                    ) : contacts.length === 0 ? (

                        <div className="p-12 text-center">
                            <Mail
                                size={40}
                                className="mx-auto text-slate-400 mb-3"
                            />

                            <p className="text-slate-500">
                                No contact messages found.
                            </p>
                        </div>

                    ) : (

                        <div className="overflow-x-auto">

                            <table className="w-full text-left">

                                <thead className="bg-slate-50 dark:bg-slate-800/70">
                                    <tr>
                                        <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                            User
                                        </th>

                                        <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                            Subject
                                        </th>

                                        <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                            Date
                                        </th>

                                        <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                            Status
                                        </th>

                                        <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {contacts.map(contact => (

                                        <tr
                                            key={contact._id}
                                            className="border-t dark:border-slate-800"
                                        >

                                            <td className="p-4">
                                                <p className="font-medium text-slate-900 dark:text-white">
                                                    {contact.name}
                                                </p>

                                                <p className="text-sm text-slate-500">
                                                    {contact.email}
                                                </p>
                                            </td>

                                            <td className="p-4 text-sm text-slate-700 dark:text-slate-300">
                                                {contact.subject}
                                            </td>

                                            <td className="p-4 text-sm text-slate-500 whitespace-nowrap">
                                                {new Date(contact.createdAt).toLocaleDateString()}
                                            </td>

                                            <td className="p-4">

                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                        contact.status === 'Resolved'
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-orange-100 text-orange-700'
                                                    }`}
                                                >
                                                    {contact.status}
                                                </span>

                                            </td>

                                            <td className="p-4">

                                                <div className="flex items-center gap-2">

                                                    <button
                                                        onClick={() => setSelectedContact(contact)}
                                                        title="View message"
                                                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800"
                                                    >
                                                        <Eye size={18} />
                                                    </button>

                                                    <button
                                                        onClick={() => handleStatusUpdate(contact)}
                                                        disabled={updatingId === contact._id}
                                                        title="Change status"
                                                        className="p-2 rounded-lg text-green-600 hover:bg-green-50 dark:hover:bg-slate-800 disabled:opacity-50"
                                                    >
                                                        <CheckCircle size={18} />
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(contact._id)}
                                                        title="Delete message"
                                                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-slate-800"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

                {/* Message Details Modal */}
                {selectedContact && (

                    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

                        <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-xl">

                            <div className="flex justify-between items-center p-5 border-b dark:border-slate-800">

                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                    Message Details
                                </h2>

                                <button
                                    onClick={() => setSelectedContact(null)}
                                    className="text-slate-500 hover:text-red-500"
                                >
                                    <X size={22} />
                                </button>

                            </div>

                            <div className="p-6 space-y-4">

                                <div>
                                    <p className="text-sm text-slate-500">
                                        Name
                                    </p>

                                    <p className="font-medium text-slate-900 dark:text-white">
                                        {selectedContact.name}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500">
                                        Email
                                    </p>

                                    <p className="font-medium text-slate-900 dark:text-white">
                                        {selectedContact.email}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500">
                                        Subject
                                    </p>

                                    <p className="font-medium text-slate-900 dark:text-white">
                                        {selectedContact.subject}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500">
                                        Message
                                    </p>

                                    <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words">
                                        {selectedContact.message}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500">
                                        Submitted
                                    </p>

                                    <p className="text-slate-700 dark:text-slate-300">
                                        {new Date(selectedContact.createdAt).toLocaleString()}
                                    </p>
                                </div>

                                <div className="flex justify-between items-center pt-3">

                                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                        Status: {selectedContact.status}
                                    </span>

                                    <button
                                        onClick={() => handleStatusUpdate(selectedContact)}
                                        disabled={updatingId === selectedContact._id}
                                        className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        Toggle Status
                                    </button>

                                </div>

                            </div>

                        </div>

                    </div>

                )}

            </div>

        </div>
    );
}

export default AdminContacts;
