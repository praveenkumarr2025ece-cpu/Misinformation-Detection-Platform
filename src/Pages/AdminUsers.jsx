
import { useEffect, useState } from 'react';

import API from '../api/axios';

import {
    Users,
    User,
    Mail,
    Calendar,
    FileText,
    CheckCircle,
    XCircle,
    Search,
    RefreshCw,
    Eye,
    Trash2,
    ShieldCheck,
    UserCheck,
    UserX,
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

function AdminUsers() {

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    // Fetch users
    const fetchUsers = async (searchValue = search) => {
        try {
            setLoading(true);
            setError('');

            const response = await API.get(
                `/user?search=${encodeURIComponent(searchValue)}`,
                getAuthConfig()
            );

            setUsers(response.data.data || []);

        } catch (error) {
            console.error(
                'FETCH USERS ERROR:',
                error.response?.data || error.message
            );

            setError(
                error.response?.data?.message ||
                'Unable to load registered users.'
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers('');
    }, []);

    // Search users
    const handleSearch = (e) => {
        e.preventDefault();
        fetchUsers(search);
    };

    // Activate / deactivate account
    const handleStatusUpdate = async (user) => {

        const newStatus = user.isActive === false;

        const action = newStatus ? 'activate' : 'deactivate';

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${user.name}'s account?`
        );

        if (!confirmed) return;

        try {
            setUpdatingId(user._id);

            const response = await API.patch(
                `/user/${user._id}/status`,
                { isActive: newStatus },
                getAuthConfig()
            );

            if (response.data.success) {

                setUsers(previous =>
                    previous.map(item =>
                        item._id === user._id
                            ? {
                                ...item,
                                ...response.data.data
                            }
                            : item
                    )
                );

                if (selectedUser?._id === user._id) {
                    setSelectedUser(previous => ({
                        ...previous,
                        ...response.data.data
                    }));
                }

                alert(response.data.message);
            }

        } catch (error) {
            console.error(
                'UPDATE USER STATUS ERROR:',
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                'Unable to update user status.'
            );

        } finally {
            setUpdatingId(null);
        }
    };

    // Delete user
    const handleDelete = async (user) => {

        const confirmed = window.confirm(
            `Are you sure you want to permanently delete ${user.name}? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setUpdatingId(user._id);

            await API.delete(
                `/user/${user._id}`,
                getAuthConfig()
            );

            setUsers(previous =>
                previous.filter(item => item._id !== user._id)
            );

            if (selectedUser?._id === user._id) {
                setSelectedUser(null);
            }

            alert('User deleted successfully.');

        } catch (error) {
            console.error(
                'DELETE USER ERROR:',
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                'Unable to delete user.'
            );

        } finally {
            setUpdatingId(null);
        }
    };

    // Statistics
    const activeCount = users.filter(
        user => user.isActive !== false
    ).length;

    const inactiveCount = users.filter(
        user => user.isActive === false
    ).length;

    const totalArticles = users.reduce(
        (total, user) => total + (user.articleCount || 0),
        0
    );

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">

            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                            User Management
                        </h1>

                        <p className="text-slate-500 dark:text-slate-400 mt-2">
                            Manage registered users and their account status.
                        </p>
                    </div>

                    <button
                        onClick={() => fetchUsers()}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border dark:border-slate-800">
                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-sm text-slate-500">
                                    Total Users
                                </p>

                                <h2 className="text-3xl font-bold mt-2 text-slate-900 dark:text-white">
                                    {users.length}
                                </h2>
                            </div>

                            <Users className="text-blue-500" size={30} />

                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border dark:border-slate-800">
                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-sm text-slate-500">
                                    Active Users
                                </p>

                                <h2 className="text-3xl font-bold mt-2 text-green-500">
                                    {activeCount}
                                </h2>
                            </div>

                            <UserCheck className="text-green-500" size={30} />

                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border dark:border-slate-800">
                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-sm text-slate-500">
                                    Deactivated Users
                                </p>

                                <h2 className="text-3xl font-bold mt-2 text-red-500">
                                    {inactiveCount}
                                </h2>
                            </div>

                            <UserX className="text-red-500" size={30} />

                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border dark:border-slate-800">
                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-sm text-slate-500">
                                    Submitted Articles
                                </p>

                                <h2 className="text-3xl font-bold mt-2 text-purple-500">
                                    {totalArticles}
                                </h2>
                            </div>

                            <FileText className="text-purple-500" size={30} />

                        </div>
                    </div>

                </div>

                {/* Search */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border dark:border-slate-800 p-5 mb-6">

                    <form
                        onSubmit={handleSearch}
                        className="flex flex-col sm:flex-row gap-3"
                    >

                        <div className="relative flex-1">

                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search users by name or email..."
                                className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                            />

                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            Search
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setSearch('');
                                fetchUsers('');
                            }}
                            className="px-5 py-3 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                            Clear
                        </button>

                    </form>

                </div>

                {/* Users Table */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border dark:border-slate-800 overflow-hidden">

                    <div className="p-5 border-b dark:border-slate-800">

                        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                            Registered Users
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                            {users.length} users displayed
                        </p>

                    </div>

                    {loading ? (

                        <div className="p-12 text-center text-slate-500">
                            Loading registered users...
                        </div>

                    ) : error ? (

                        <div className="p-10 text-center">

                            <p className="text-red-500 mb-4">
                                {error}
                            </p>

                            <button
                                onClick={() => fetchUsers()}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                            >
                                Try Again
                            </button>

                        </div>

                    ) : users.length === 0 ? (

                        <div className="p-12 text-center">

                            <Users
                                size={40}
                                className="mx-auto text-slate-400 mb-3"
                            />

                            <p className="text-slate-500">
                                No registered users found.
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
                                            Registered
                                        </th>

                                        <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                            Articles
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

                                    {users.map(user => (

                                        <tr
                                            key={user._id}
                                            className="border-t dark:border-slate-800"
                                        >

                                            <td className="p-4">

                                                <p className="font-medium text-slate-900 dark:text-white">
                                                    {user.name}
                                                </p>

                                                <p className="text-sm text-slate-500">
                                                    {user.email}
                                                </p>

                                            </td>

                                            <td className="p-4 text-sm text-slate-500 whitespace-nowrap">
                                                {user.createdAt
                                                    ? new Date(user.createdAt).toLocaleDateString()
                                                    : 'Not available'}
                                            </td>

                                            <td className="p-4">

                                                <span className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                                                    <FileText
                                                        size={16}
                                                        className="text-purple-500"
                                                    />

                                                    {user.articleCount || 0}
                                                </span>

                                            </td>

                                            <td className="p-4">

                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                        user.isActive === false
                                                            ? 'bg-red-100 text-red-700'
                                                            : 'bg-green-100 text-green-700'
                                                    }`}
                                                >
                                                    {user.isActive === false
                                                        ? 'Deactivated'
                                                        : 'Active'}
                                                </span>

                                            </td>

                                            <td className="p-4">

                                                <div className="flex items-center gap-2">

                                                    <button
                                                        onClick={() => setSelectedUser(user)}
                                                        title="View user"
                                                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800"
                                                    >
                                                        <Eye size={18} />
                                                    </button>

                                                    <button
                                                        onClick={() => handleStatusUpdate(user)}
                                                        disabled={updatingId === user._id}
                                                        title={user.isActive === false ? 'Activate user' : 'Deactivate user'}
                                                        className={`p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 ${
                                                            user.isActive === false
                                                                ? 'text-green-600'
                                                                : 'text-orange-600'
                                                        }`}
                                                    >
                                                        {user.isActive === false
                                                            ? <UserCheck size={18} />
                                                            : <UserX size={18} />}
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(user)}
                                                        disabled={updatingId === user._id}
                                                        title="Delete user"
                                                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-slate-800 disabled:opacity-50"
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

                {/* User Details Modal */}
                {selectedUser && (

                    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

                        <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-xl">

                            <div className="flex justify-between items-center p-5 border-b dark:border-slate-800">

                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                    User Details
                                </h2>

                                <button
                                    onClick={() => setSelectedUser(null)}
                                    className="text-slate-500 hover:text-red-500"
                                >
                                    <X size={22} />
                                </button>

                            </div>

                            <div className="p-6 space-y-5">

                                <div className="flex items-center gap-3">

                                    <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
                                        <User
                                            size={24}
                                            className="text-blue-600"
                                        />
                                    </div>

                                    <div>

                                        <h3 className="font-semibold text-slate-900 dark:text-white">
                                            {selectedUser.name}
                                        </h3>

                                        <p className="text-sm text-slate-500">
                                            Registered user
                                        </p>

                                    </div>

                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 mb-1">
                                        Email
                                    </p>

                                    <p className="flex items-center gap-2 text-slate-900 dark:text-white break-all">
                                        <Mail size={16} />
                                        {selectedUser.email}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 mb-1">
                                        User ID
                                    </p>

                                    <p className="text-sm text-slate-700 dark:text-slate-300 break-all">
                                        {selectedUser._id}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 mb-1">
                                        Registration Date
                                    </p>

                                    <p className="flex items-center gap-2 text-slate-900 dark:text-white">
                                        <Calendar size={16} />

                                        {selectedUser.createdAt
                                            ? new Date(selectedUser.createdAt).toLocaleString()
                                            : 'Not available'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 mb-1">
                                        Submitted Articles
                                    </p>

                                    <p className="flex items-center gap-2 text-slate-900 dark:text-white">
                                        <FileText size={16} />
                                        {selectedUser.articleCount || 0}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 mb-1">
                                        Account Status
                                    </p>

                                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                                        selectedUser.isActive === false
                                            ? 'bg-red-100 text-red-700'
                                            : 'bg-green-100 text-green-700'
                                    }`}>
                                        {selectedUser.isActive === false
                                            ? <XCircle size={14} />
                                            : <CheckCircle size={14} />}

                                        {selectedUser.isActive === false
                                            ? 'Deactivated'
                                            : 'Active'}
                                    </span>
                                </div>

                                <div className="pt-4 border-t dark:border-slate-800 flex justify-between gap-3">

                                    <button
                                        onClick={() => handleStatusUpdate(selectedUser)}
                                        disabled={updatingId === selectedUser._id}
                                        className={`flex-1 py-2.5 rounded-lg text-white disabled:opacity-50 ${
                                            selectedUser.isActive === false
                                                ? 'bg-green-600 hover:bg-green-700'
                                                : 'bg-orange-600 hover:bg-orange-700'
                                        }`}
                                    >
                                        {selectedUser.isActive === false
                                            ? 'Activate Account'
                                            : 'Deactivate Account'}
                                    </button>

                                    <button
                                        onClick={() => setSelectedUser(null)}
                                        className="px-5 py-2.5 rounded-lg border dark:border-slate-700 text-slate-700 dark:text-slate-300"
                                    >
                                        Close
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

export default AdminUsers;
