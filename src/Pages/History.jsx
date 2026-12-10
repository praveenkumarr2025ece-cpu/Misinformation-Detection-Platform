
import { useEffect, useState } from 'react';

import {
    Search,
    History as HistoryIcon,
    CheckCircle,
    Clock,
    ShieldAlert,
    ExternalLink,
    ChevronDown,
    ChevronUp,
    ArrowUpDown,
    Newspaper
} from 'lucide-react';

import API from '../api/axios';

function History() {
    const [articles, setArticles] = useState([]);

    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [sortOrder, setSortOrder] = useState('newest');
    const [expandedArticle, setExpandedArticle] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingId, setUpdatingId] = useState(null);

    // Get JWT authentication configuration
    function getAuthConfig() {
        const token = localStorage.getItem('token');

        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    }

    // Fetch all normal users' articles for admin verification history
    async function fetchArticles() {
        try {
            setLoading(true);
            setError('');

            const response = await API.get(
                '/articles/',
                getAuthConfig()
            );

            setArticles(response.data.data || []);

        } catch (err) {
            console.error('Admin History API error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load verification history.'
            );

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchArticles();
    }, []);

    // Admin verifies an article using the dedicated verification API
    async function updateStatus(id, newStatus) {
        const article = articles.find(
            item => (item._id || item.id) === id
        );

        if (!article || article.status === newStatus) {
            return;
        }

        try {
            setUpdatingId(id);
            setError('');

            const response = await API.patch(
                `/articles/${id}/verify`,
                {
                    status: newStatus,
                    verificationRemarks: article.verificationRemarks || ''
                },
                getAuthConfig()
            );

            const updatedArticle = response.data.data;

            setArticles(previous =>
                previous.map(item =>
                    (item._id || item.id) === id
                        ? {
                            ...item,
                            ...updatedArticle
                        }
                        : item
                )
            );

        } catch (err) {
            console.error('Article verification error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to verify article.'
            );

        } finally {
            setUpdatingId(null);
        }
    }

    function getStatusStyle(status) {
        switch (status) {
            case 'Verified':
                return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';

            case 'Fake News':
                return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';

            case 'Under Review':
                return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';

            default:
                return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
        }
    }

    function getStatusIcon(status) {
        switch (status) {
            case 'Verified':
                return <CheckCircle size={15} />;

            case 'Fake News':
                return <ShieldAlert size={15} />;

            case 'Under Review':
                return <Newspaper size={15} />;

            default:
                return <Clock size={15} />;
        }
    }

    function formatDate(date) {
        if (!date) return 'Date unavailable';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Date unavailable';
        }

        return parsedDate.toLocaleString();
    }

    // Statistics
    const pendingCount = articles.filter(
        article => !article.status || article.status === 'Pending'
    ).length;

    const verifiedCount = articles.filter(
        article => article.status === 'Verified'
    ).length;

    const fakeCount = articles.filter(
        article => article.status === 'Fake News'
    ).length;

    // Search, filter and sort articles
    const filteredArticles = articles
        .filter(article => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                (article.title || '').toLowerCase().includes(search) ||
                (article.content || '').toLowerCase().includes(search) ||
                (article.userId?.name || '').toLowerCase().includes(search) ||
                (article.userId?.email || '').toLowerCase().includes(search);

            const matchesStatus =
                filterStatus === 'All' ||
                (filterStatus === 'Pending'
                    ? !article.status || article.status === 'Pending'
                    : article.status === filterStatus);

            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            const dateA = new Date(a.submittedAt || 0).getTime();
            const dateB = new Date(b.submittedAt || 0).getTime();

            return sortOrder === 'newest'
                ? dateB - dateA
                : dateA - dateB;
        });

    return (
        <main className="min-h-screen w-full min-w-0 max-w-full overflow-x-hidden bg-background p-4 text-foreground sm:p-6 lg:p-8">

            {/* Header */}
            <div className="mb-8 flex items-center gap-3">
                <div className="flex shrink-0 items-center justify-center rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                    <HistoryIcon size={25} />
                </div>

                <div className="min-w-0">
                    <h1 className="text-2xl font-bold sm:text-3xl">
                        Verification History
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Review, search and manage articles submitted by users.
                    </p>
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className="py-10 text-center text-muted-foreground">
                    Loading verification history...
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-700">
                    {error}

                    <button
                        onClick={fetchArticles}
                        className="ml-3 font-semibold underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {!loading && (
                <>
                    {/* Statistics */}
                    <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-sm text-muted-foreground">
                                    Total Articles
                                </p>
                                <Newspaper size={22} className="text-blue-600" />
                            </div>

                            <h2 className="mt-3 text-3xl font-bold">
                                {articles.length}
                            </h2>
                        </div>

                        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-sm text-muted-foreground">
                                    Pending
                                </p>
                                <Clock size={22} className="text-yellow-500" />
                            </div>

                            <h2 className="mt-3 text-3xl font-bold">
                                {pendingCount}
                            </h2>
                        </div>

                        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-sm text-muted-foreground">
                                    Verified
                                </p>
                                <CheckCircle size={22} className="text-green-600" />
                            </div>

                            <h2 className="mt-3 text-3xl font-bold">
                                {verifiedCount}
                            </h2>
                        </div>

                        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-sm text-muted-foreground">
                                    Fake News
                                </p>
                                <ShieldAlert size={22} className="text-red-600" />
                            </div>

                            <h2 className="mt-3 text-3xl font-bold">
                                {fakeCount}
                            </h2>
                        </div>

                    </div>

                    {/* Search and Filters */}
                    <div className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm">

                        <h2 className="mb-4 font-semibold">
                            Find Articles
                        </h2>

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

                            <div className="relative min-w-0">
                                <Search
                                    size={19}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                />

                                <input
                                    type="text"
                                    placeholder="Search title, content or user..."
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    className="h-12 w-full rounded-lg border border-input bg-background py-3 pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <select
                                value={filterStatus}
                                onChange={e => setFilterStatus(e.target.value)}
                                className="h-12 w-full rounded-lg border border-input bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Pending">Pending</option>
                                <option value="Verified">Verified</option>
                                <option value="Fake News">Fake News</option>
                                <option value="Under Review">Under Review</option>
                            </select>

                            <div className="relative min-w-0">
                                <ArrowUpDown
                                    size={17}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                />

                                <select
                                    value={sortOrder}
                                    onChange={e => setSortOrder(e.target.value)}
                                    className="h-12 w-full appearance-none rounded-lg border border-input bg-background py-3 pl-11 pr-9 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="newest">Newest First</option>
                                    <option value="oldest">Oldest First</option>
                                </select>

                                <ChevronDown
                                    size={16}
                                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                                />
                            </div>

                        </div>
                    </div>

                    {/* Article History */}
                    <div className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">

                        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-xl font-semibold">
                                    Article History
                                </h2>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    {filteredArticles.length} matching articles
                                </p>
                            </div>

                            <span className="w-fit rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                {filteredArticles.length} Results
                            </span>
                        </div>

                        {filteredArticles.length === 0 ? (
                            <div className="py-12 text-center">
                                <Newspaper
                                    size={42}
                                    className="mx-auto text-muted-foreground"
                                />

                                <h3 className="mt-4 font-semibold">
                                    No Articles Found
                                </h3>

                                <p className="mt-2 text-sm text-muted-foreground">
                                    No submitted articles match your search or filter.
                                </p>

                                <button
                                    onClick={() => {
                                        setSearchTerm('');
                                        setFilterStatus('All');
                                    }}
                                    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-5">
                                {filteredArticles.map(article => {
                                    const id = article._id || article.id;
                                    const isExpanded = expandedArticle === id;

                                    return (
                                        <article
                                            key={id}
                                            className="min-w-0 overflow-hidden rounded-xl border border-border p-5 transition hover:shadow-md"
                                        >

                                            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                <h3 className="min-w-0 break-words text-lg font-semibold">
                                                    {article.title}
                                                </h3>

                                                <span className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(article.status)}`}>
                                                    {getStatusIcon(article.status)}
                                                    {article.status || 'Pending'}
                                                </span>
                                            </div>

                                            {/* Submitter details */}
                                            <div className="mt-3 text-sm text-muted-foreground">
                                                <p>
                                                    Submitted by:{' '}
                                                    <span className="font-medium text-foreground">
                                                        {article.userId?.name || 'Unknown user'}
                                                    </span>
                                                </p>

                                                {article.userId?.email && (
                                                    <p className="mt-1">
                                                        Email: {article.userId.email}
                                                    </p>
                                                )}
                                            </div>

                                            <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
                                                {isExpanded
                                                    ? article.content
                                                    : `${(article.content || '').slice(0, 180)}${(article.content || '').length > 180 ? '...' : ''}`}
                                            </p>

                                            {(article.content || '').length > 180 && (
                                                <button
                                                    onClick={() => setExpandedArticle(isExpanded ? null : id)}
                                                    className="mt-2 flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
                                                >
                                                    {isExpanded ? (
                                                        <>
                                                            Show Less
                                                            <ChevronUp size={16} />
                                                        </>
                                                    ) : (
                                                        <>
                                                            Read More
                                                            <ChevronDown size={16} />
                                                        </>
                                                    )}
                                                </button>
                                            )}

                                            <div className="mt-5 flex min-w-0 flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">

                                                {article.source ? (
                                                    <a
                                                        href={article.source}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex min-w-0 items-center gap-2 break-all text-sm text-blue-600 hover:underline dark:text-blue-400"
                                                    >
                                                        <ExternalLink size={15} className="shrink-0" />
                                                        <span className="break-all">
                                                            {article.source}
                                                        </span>
                                                    </a>
                                                ) : (
                                                    <span className="text-sm text-muted-foreground">
                                                        No source provided
                                                    </span>
                                                )}

                                                <span className="shrink-0 text-xs text-muted-foreground">
                                                    {formatDate(article.submittedAt)}
                                                </span>
                                            </div>

                                            {/* Verification remarks */}
                                            {article.verificationRemarks && (
                                                <div className="mt-4 rounded-lg bg-muted p-3">
                                                    <p className="text-xs font-semibold text-muted-foreground">
                                                        Verification Remarks
                                                    </p>

                                                    <p className="mt-1 whitespace-pre-wrap break-words text-sm">
                                                        {article.verificationRemarks}
                                                    </p>
                                                </div>
                                            )}

                                            {/* Admin verification buttons */}
                                            <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">

                                                <button
                                                    onClick={() => updateStatus(id, 'Verified')}
                                                    disabled={article.status === 'Verified' || updatingId === id}
                                                    className="rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                                                >
                                                    {updatingId === id ? 'Updating...' : 'Mark Verified'}
                                                </button>

                                                <button
                                                    onClick={() => updateStatus(id, 'Fake News')}
                                                    disabled={article.status === 'Fake News' || updatingId === id}
                                                    className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                                                >
                                                    {updatingId === id ? 'Updating...' : 'Mark Fake News'}
                                                </button>

                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </>
            )}
        </main>
    );
}

export default History;
