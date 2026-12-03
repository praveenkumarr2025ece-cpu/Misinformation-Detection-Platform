
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import API from '../api/axios';

import {
    Users,
    FileText,
    Clock,
    ShieldCheck,
    ShieldAlert,
    RefreshCw,
    MessageSquare,
    LayoutDashboard
} from 'lucide-react';

function getAuthConfig() {
    const token = localStorage.getItem('token');

    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };
}

function AdminDashboard() {

    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await API.get(
                '/reports/admin-summary',
                getAuthConfig()
            );

            setDashboard(response.data.data);

        } catch (error) {
            console.error(
                'ADMIN DASHBOARD ERROR:',
                error.response?.data || error.message
            );

            setError(
                error.response?.data?.message ||
                'Unable to load admin dashboard.'
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const statistics = dashboard ? [
        {
            title: 'Total Users',
            value: dashboard.totalUsers,
            icon: Users,
            color: 'text-blue-500',
            background: 'bg-blue-100 dark:bg-blue-900/30'
        },
        {
            title: 'Total Articles',
            value: dashboard.totalArticles,
            icon: FileText,
            color: 'text-purple-500',
            background: 'bg-purple-100 dark:bg-purple-900/30'
        },
        {
            title: 'Pending Review',
            value: dashboard.pendingArticles,
            icon: Clock,
            color: 'text-orange-500',
            background: 'bg-orange-100 dark:bg-orange-900/30'
        },
        {
            title: 'Verified Safe',
            value: dashboard.verifiedArticles,
            icon: ShieldCheck,
            color: 'text-green-500',
            background: 'bg-green-100 dark:bg-green-900/30'
        },
        {
            title: 'Fake News',
            value: dashboard.fakeArticles,
            icon: ShieldAlert,
            color: 'text-red-500',
            background: 'bg-red-100 dark:bg-red-900/30'
        },
        {
            title: 'Under Review',
            value: dashboard.reviewArticles,
            icon: Clock,
            color: 'text-indigo-500',
            background: 'bg-indigo-100 dark:bg-indigo-900/30'
        }
    ] : [];

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Verified':
                return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';

            case 'Fake News':
                return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';

            case 'Under Review':
                return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';

            default:
                return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">

            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                            Admin Dashboard
                        </h1>

                        <p className="text-slate-500 dark:text-slate-400 mt-2">
                            Monitor users, articles and platform activity.
                        </p>
                    </div>

                    <button
                        onClick={fetchDashboard}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </div>

                {loading ? (

                    <div className="bg-white dark:bg-slate-900 rounded-xl border dark:border-slate-800 p-12 text-center text-slate-500">
                        Loading admin dashboard...
                    </div>

                ) : error ? (

                    <div className="bg-white dark:bg-slate-900 rounded-xl border dark:border-slate-800 p-10 text-center">

                        <p className="text-red-500 mb-4">
                            {error}
                        </p>

                        <button
                            onClick={fetchDashboard}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                        >
                            Try Again
                        </button>

                    </div>

                ) : dashboard && (

                    <>

                        {/* Statistics */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">

                            {statistics.map((item) => {

                                const Icon = item.icon;

                                return (
                                    <div
                                        key={item.title}
                                        className="bg-white dark:bg-slate-900 p-5 rounded-xl border dark:border-slate-800"
                                    >

                                        <div className="flex items-center justify-between">

                                            <div>
                                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                                    {item.title}
                                                </p>

                                                <h2 className={`text-3xl font-bold mt-2 ${item.color}`}>
                                                    {item.value}
                                                </h2>
                                            </div>

                                            <div className={`p-3 rounded-xl ${item.background}`}>
                                                <Icon className={item.color} size={27} />
                                            </div>

                                        </div>

                                    </div>
                                );
                            })}

                        </div>

                        {/* Quick Actions */}
                        <div className="bg-white dark:bg-slate-900 rounded-xl border dark:border-slate-800 p-5 mb-8">

                            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-5">
                                Admin Quick Actions
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                <button
                                    onClick={() => navigate('/admin/articles')}
                                    className="flex items-center gap-3 p-4 rounded-xl border dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-800 text-left"
                                >
                                    <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                        <FileText className="text-blue-600" size={23} />
                                    </div>

                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">
                                            Article Verification
                                        </p>

                                        <p className="text-sm text-slate-500">
                                            Review and verify submitted articles
                                        </p>
                                    </div>
                                </button>

                                <button
                                    onClick={() => navigate('/admin/contacts')}
                                    className="flex items-center gap-3 p-4 rounded-xl border dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-800 text-left"
                                >
                                    <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                                        <MessageSquare className="text-purple-600" size={23} />
                                    </div>

                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">
                                            Contact Management
                                        </p>

                                        <p className="text-sm text-slate-500">
                                            Manage user contact messages
                                        </p>
                                    </div>
                                </button>

                            </div>

                        </div>

                        {/* Recent Articles */}
                        <div className="bg-white dark:bg-slate-900 rounded-xl border dark:border-slate-800 overflow-hidden">

                            <div className="flex items-center justify-between p-5 border-b dark:border-slate-800">

                                <div>
                                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                                        Recent Article Submissions
                                    </h2>

                                    <p className="text-sm text-slate-500 mt-1">
                                        Latest articles submitted by all users.
                                    </p>
                                </div>

                                <LayoutDashboard className="text-blue-500" size={23} />

                            </div>

                            {dashboard.recentArticles?.length > 0 ? (

                                <div className="overflow-x-auto">

                                    <table className="w-full text-left">

                                        <thead className="bg-slate-50 dark:bg-slate-800/70">

                                            <tr>
                                                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                                    Article
                                                </th>

                                                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                                    Submitted By
                                                </th>

                                                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                                    Date
                                                </th>

                                                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                                    Status
                                                </th>
                                            </tr>

                                        </thead>

                                        <tbody>

                                            {dashboard.recentArticles.map(article => (

                                                <tr
                                                    key={article._id}
                                                    className="border-t dark:border-slate-800"
                                                >

                                                    <td className="p-4">
                                                        <p className="font-medium text-slate-900 dark:text-white">
                                                            {article.title}
                                                        </p>

                                                        <p className="text-sm text-slate-500 mt-1">
                                                            {article.source || 'No source'}
                                                        </p>
                                                    </td>

                                                    <td className="p-4 text-sm text-slate-600 dark:text-slate-300">
                                                        {article.userId?.name || 'Unknown User'}
                                                    </td>

                                                    <td className="p-4 text-sm text-slate-500 whitespace-nowrap">
                                                        {article.submittedAt
                                                            ? new Date(article.submittedAt).toLocaleDateString()
                                                            : 'N/A'}
                                                    </td>

                                                    <td className="p-4">
                                                        <span
                                                            className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(article.status)}`}
                                                        >
                                                            {article.status || 'Pending'}
                                                        </span>
                                                    </td>

                                                </tr>

                                            ))}

                                        </tbody>

                                    </table>

                                </div>

                            ) : (

                                <div className="p-10 text-center text-slate-500">
                                    No article submissions found.
                                </div>

                            )}

                        </div>

                    </>

                )}

            </div>

        </div>
    );
}

export default AdminDashboard;
