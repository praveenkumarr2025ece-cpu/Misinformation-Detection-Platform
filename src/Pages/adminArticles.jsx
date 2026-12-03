
import { useEffect, useState } from 'react';

import API from '../api/axios';

import {
    FileText,
    Clock,
    CheckCircle,
    AlertCircle,
    RefreshCw,
    Eye,
    X,
    ShieldCheck,
    ShieldAlert,
    Search
} from 'lucide-react';

function getAuthConfig() {
    const token = localStorage.getItem('token');

    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };
}

function AdminArticles() {

    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedArticle, setSelectedArticle] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);
    const [remarks, setRemarks] = useState({});
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch all submitted articles
    const fetchArticles = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await API.get(
                '/articles',
                getAuthConfig()
            );

            setArticles(response.data.data || []);

        } catch (error) {
            console.error(
                'FETCH ARTICLES ERROR:',
                error.response?.data || error.message
            );

            setError(
                error.response?.data?.message ||
                'Unable to load articles.'
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchArticles();
    }, []);

    // Verify an article as Safe or Fake News
    const handleVerification = async (article, newStatus) => {

        const confirmation = window.confirm(
            `Are you sure you want to mark this article as "${newStatus}"?`
        );

        if (!confirmation) return;

        try {
            setUpdatingId(article._id);

            const verificationRemarks =
                remarks[article._id] || '';

            const response = await API.patch(
                `/articles/${article._id}/verify`,
                {
                    status: newStatus,
                    verificationRemarks
                },
                getAuthConfig()
            );

            if (response.data.success) {

                const updatedArticle = response.data.data || {
                    ...article,
                    status: newStatus,
                    verificationRemarks
                };

                setArticles(previous =>
                    previous.map(item =>
                        item._id === article._id
                            ? updatedArticle
                            : item
                    )
                );

                if (selectedArticle?._id === article._id) {
                    setSelectedArticle(updatedArticle);
                }

                alert(`Article marked as ${newStatus}.`);
            }

        } catch (error) {
            console.error(
                'VERIFY ARTICLE ERROR:',
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                'Unable to verify this article.'
            );

        } finally {
            setUpdatingId(null);
        }
    };

    const pendingCount = articles.filter(
        article => article.status === 'Pending'
    ).length;

    const verifiedCount = articles.filter(
        article => article.status === 'Verified'
    ).length;

    const fakeCount = articles.filter(
        article => article.status === 'Fake News'
    ).length;

    const filteredArticles = articles.filter(article => {
        const search = searchTerm.toLowerCase();

        return (
            (article.title || '').toLowerCase().includes(search) ||
            (article.source || '').toLowerCase().includes(search) ||
            (article.content || '').toLowerCase().includes(search)
        );
    });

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

    const getAuthorName = (article) => {
        if (article.userId && typeof article.userId === 'object') {
            return article.userId.name || article.userId.email || 'Registered User';
        }

        return 'Registered User';
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">

            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                            Article Verification
                        </h1>

                        <p className="text-slate-500 dark:text-slate-400 mt-2">
                            Review submitted articles and verify their authenticity.
                        </p>
                    </div>

                    <button
                        onClick={fetchArticles}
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
                                    Total Articles
                                </p>

                                <h2 className="text-3xl font-bold mt-2 text-slate-900 dark:text-white">
                                    {articles.length}
                                </h2>
                            </div>

                            <FileText className="text-blue-500" size={30} />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border dark:border-slate-800">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">
                                    Pending Review
                                </p>

                                <h2 className="text-3xl font-bold mt-2 text-orange-500">
                                    {pendingCount}
                                </h2>
                            </div>

                            <Clock className="text-orange-500" size={30} />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border dark:border-slate-800">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">
                                    Verified Safe
                                </p>

                                <h2 className="text-3xl font-bold mt-2 text-green-500">
                                    {verifiedCount}
                                </h2>
                            </div>

                            <ShieldCheck className="text-green-500" size={30} />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border dark:border-slate-800">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">
                                    Fake News
                                </p>

                                <h2 className="text-3xl font-bold mt-2 text-red-500">
                                    {fakeCount}
                                </h2>
                            </div>

                            <ShieldAlert className="text-red-500" size={30} />
                        </div>
                    </div>

                </div>

                {/* Search */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border dark:border-slate-800 p-4 mb-6">

                    <div className="relative">
                        <Search
                            size={19}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search articles by title, source or content..."
                            className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                </div>

                {/* Articles Table */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border dark:border-slate-800 overflow-hidden">

                    <div className="p-5 border-b dark:border-slate-800">
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                            All Submitted Articles
                        </h2>
                    </div>

                    {loading ? (

                        <div className="p-12 text-center text-slate-500">
                            Loading articles...
                        </div>

                    ) : error ? (

                        <div className="p-10 text-center">
                            <p className="text-red-500 mb-4">
                                {error}
                            </p>

                            <button
                                onClick={fetchArticles}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                            >
                                Try Again
                            </button>
                        </div>

                    ) : filteredArticles.length === 0 ? (

                        <div className="p-12 text-center">
                            <FileText
                                size={40}
                                className="mx-auto text-slate-400 mb-3"
                            />

                            <p className="text-slate-500">
                                No articles found.
                            </p>
                        </div>

                    ) : (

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

                                        <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredArticles.map(article => (

                                        <tr
                                            key={article._id}
                                            className="border-t dark:border-slate-800"
                                        >

                                            <td className="p-4 max-w-xs">
                                                <p className="font-medium text-slate-900 dark:text-white">
                                                    {article.title}
                                                </p>

                                                <p className="text-sm text-slate-500 mt-1">
                                                    {article.source || 'No source provided'}
                                                </p>
                                            </td>

                                            <td className="p-4 text-sm text-slate-600 dark:text-slate-300">
                                                {getAuthorName(article)}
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

                                            <td className="p-4">
                                                <button
                                                    onClick={() => setSelectedArticle(article)}
                                                    title="View article"
                                                    className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

                {/* Article Details Modal */}
                {selectedArticle && (

                    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

                        <div className="bg-white dark:bg-slate-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">

                            <div className="flex justify-between items-center p-5 border-b dark:border-slate-800">

                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                    Article Review
                                </h2>

                                <button
                                    onClick={() => setSelectedArticle(null)}
                                    className="text-slate-500 hover:text-red-500"
                                >
                                    <X size={22} />
                                </button>

                            </div>

                            <div className="p-6 space-y-5">

                                <div>
                                    <p className="text-sm text-slate-500 mb-1">
                                        Article Title
                                    </p>

                                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                                        {selectedArticle.title}
                                    </h3>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 mb-1">
                                        Source
                                    </p>

                                    <p className="text-slate-700 dark:text-slate-300 break-words">
                                        {selectedArticle.source || 'Not provided'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 mb-1">
                                        Article Content
                                    </p>

                                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words">
                                        {selectedArticle.content}
                                    </div>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 mb-1">
                                        Submitted By
                                    </p>

                                    <p className="text-slate-700 dark:text-slate-300">
                                        {getAuthorName(selectedArticle)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 mb-1">
                                        Current Status
                                    </p>

                                    <span
                                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(selectedArticle.status)}`}
                                    >
                                        {selectedArticle.status || 'Pending'}
                                    </span>
                                </div>

                                {selectedArticle.verificationRemarks && (
                                    <div>
                                        <p className="text-sm text-slate-500 mb-1">
                                            Previous Verification Remarks
                                        </p>

                                        <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                                            {selectedArticle.verificationRemarks}
                                        </p>
                                    </div>
                                )}

                                {/* Admin Remarks */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                        Verification Remarks
                                    </label>

                                    <textarea
                                        rows="3"
                                        value={remarks[selectedArticle._id] ?? selectedArticle.verificationRemarks ?? ''}
                                        onChange={(e) =>
                                            setRemarks(previous => ({
                                                ...previous,
                                                [selectedArticle._id]: e.target.value
                                            }))
                                        }
                                        placeholder="Enter your verification findings..."
                                        className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                {/* Verification Buttons */}
                                <div className="flex flex-col sm:flex-row gap-3 pt-3">

                                    <button
                                        onClick={() => handleVerification(selectedArticle, 'Verified')}
                                        disabled={updatingId === selectedArticle._id}
                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                                    >
                                        <ShieldCheck size={18} />
                                        {updatingId === selectedArticle._id
                                            ? 'Updating...'
                                            : 'Mark as Safe'}
                                    </button>

                                    <button
                                        onClick={() => handleVerification(selectedArticle, 'Fake News')}
                                        disabled={updatingId === selectedArticle._id}
                                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                                    >
                                        <ShieldAlert size={18} />
                                        Mark as Fake News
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

export default AdminArticles;
