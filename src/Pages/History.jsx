
import { useEffect, useState } from 'react';

import {
    Search,
    History as HistoryIcon,
    CheckCircle,
    Clock,
    ShieldAlert,
    FileSearch,
    ExternalLink,
    ChevronDown,
    ChevronUp,
    ArrowUpDown,
    Newspaper
} from 'lucide-react';

function History() {
    const [articles, setArticles] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('articles') || '[]');
        } catch {
            return [];
        }
    });

    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [sortOrder, setSortOrder] = useState('newest');
    const [expandedArticle, setExpandedArticle] = useState(null);

    useEffect(() => {
        const updateArticles = () => {
            try {
                setArticles(
                    JSON.parse(localStorage.getItem('articles') || '[]')
                );
            } catch {
                setArticles([]);
            }
        };

        window.addEventListener('storage', updateArticles);

        return () => {
            window.removeEventListener('storage', updateArticles);
        };
    }, []);

    function updateStatus(id, newStatus) {
        const article = articles.find((item) => item.id === id);

        if (!article || article.status === newStatus) return;

        const updatedArticles = articles.map((item) =>
            item.id === id ? { ...item, status: newStatus } : item
        );

        setArticles(updatedArticles);

        localStorage.setItem(
            'articles',
            JSON.stringify(updatedArticles)
        );

        try {
            const notifications = JSON.parse(
                localStorage.getItem('truthLensNotifications') || '[]'
            );

            const newNotification = {
                id: Date.now(),
                message: `Article marked as ${newStatus}`,
                articleTitle: article.title,
                type: 'status',
                createdAt: new Date().toISOString(),
                read: false
            };

            localStorage.setItem(
                'truthLensNotifications',
                JSON.stringify([newNotification, ...notifications])
            );

            window.dispatchEvent(new Event('notificationsUpdated'));
        } catch (error) {
            console.error('Notification error:', error);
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
                return <FileSearch size={15} />;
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

    const pendingCount = articles.filter(
        (article) => !article.status || article.status === 'Pending'
    ).length;

    const verifiedCount = articles.filter(
        (article) => article.status === 'Verified'
    ).length;

    const fakeCount = articles.filter(
        (article) => article.status === 'Fake News'
    ).length;

    const filteredArticles = articles
        .filter((article) => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                (article.title || '').toLowerCase().includes(search) ||
                (article.content || '').toLowerCase().includes(search);

            const matchesStatus =
                filterStatus === 'All' ||
                (filterStatus === 'Pending'
                    ? !article.status || article.status === 'Pending'
                    : article.status === filterStatus);

            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            const dateA = new Date(a.submittedAt).getTime() || 0;
            const dateB = new Date(b.submittedAt).getTime() || 0;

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
                        Search, filter and manage submitted news articles.
                    </p>
                </div>
            </div>

            {/* Statistics */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-muted-foreground">Total Articles</p>
                        <Newspaper size={22} className="shrink-0 text-blue-600" />
                    </div>
                    <h2 className="mt-3 text-3xl font-bold">{articles.length}</h2>
                </div>

                <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-muted-foreground">Pending</p>
                        <Clock size={22} className="shrink-0 text-yellow-500" />
                    </div>
                    <h2 className="mt-3 text-3xl font-bold">{pendingCount}</h2>
                </div>

                <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-muted-foreground">Verified</p>
                        <CheckCircle size={22} className="shrink-0 text-green-600" />
                    </div>
                    <h2 className="mt-3 text-3xl font-bold">{verifiedCount}</h2>
                </div>

                <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-muted-foreground">Fake News</p>
                        <ShieldAlert size={22} className="shrink-0 text-red-600" />
                    </div>
                    <h2 className="mt-3 text-3xl font-bold">{fakeCount}</h2>
                </div>

            </div>

            {/* Search and Filters */}
            <div className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm">

                <h2 className="mb-4 font-semibold">Find Articles</h2>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

                    {/* Search Input */}
                    <div className="relative min-w-0">

                        <Search
                            size={19}
                            className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground"
                        />

                        <input
                            type="text"
                            placeholder="Search title or content..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="h-12 w-full min-w-0 rounded-lg border border-input bg-background py-3 pl-11 pr-4 text-left text-sm leading-normal outline-none focus:ring-2 focus:ring-blue-500"
                        />

                    </div>

                    {/* Status Filter */}
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="h-12 w-full min-w-0 rounded-lg border border-input bg-background px-4 text-left text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="All">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Verified">Verified</option>
                        <option value="Fake News">Fake News</option>
                        <option value="Under Review">Under Review</option>
                    </select>

                    {/* Sorting */}
                    <div className="relative min-w-0">

                        <ArrowUpDown
                            size={17}
                            className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground"
                        />

                        <select
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                            className="h-12 w-full min-w-0 appearance-none rounded-lg border border-input bg-background py-3 pl-11 pr-9 text-left text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                        </select>

                        <ChevronDown
                            size={16}
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        />

                    </div>

                </div>
            </div>

            {/* Article History */}
            <div className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">

                <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">Article History</h2>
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
                        <Newspaper size={42} className="mx-auto text-muted-foreground" />

                        <h3 className="mt-4 font-semibold">No Articles Found</h3>

                        <p className="mt-2 text-sm text-muted-foreground">
                            Try changing your search or filter settings.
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

                        {filteredArticles.map((article) => {
                            const isExpanded = expandedArticle === article.id;

                            return (
                                <article
                                    key={article.id}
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

                                    <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
                                        {isExpanded
                                            ? article.content
                                            : `${(article.content || '').slice(0, 180)}${(article.content || '').length > 180 ? '...' : ''}`}
                                    </p>

                                    {(article.content || '').length > 180 && (
                                        <button
                                            onClick={() => setExpandedArticle(isExpanded ? null : article.id)}
                                            className="mt-2 flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
                                        >
                                            {isExpanded ? (
                                                <>Show Less <ChevronUp size={16} /></>
                                            ) : (
                                                <>Read More <ChevronDown size={16} /></>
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
                                                <span className="break-all">{article.source}</span>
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

                                    <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">

                                        <button
                                            onClick={() => updateStatus(article.id, 'Verified')}
                                            disabled={article.status === 'Verified'}
                                            className="rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                                        >
                                            Mark Verified
                                        </button>

                                        <button
                                            onClick={() => updateStatus(article.id, 'Fake News')}
                                            disabled={article.status === 'Fake News'}
                                            className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                                        >
                                            Mark Fake News
                                        </button>

                                        <button
                                            onClick={() => updateStatus(article.id, 'Under Review')}
                                            disabled={article.status === 'Under Review'}
                                            className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                                        >
                                            Under Review
                                        </button>

                                        <button
                                            onClick={() => updateStatus(article.id, 'Pending')}
                                            disabled={!article.status || article.status === 'Pending'}
                                            className="rounded-lg bg-yellow-500 px-3 py-2 text-xs font-medium text-white transition hover:bg-yellow-600 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                                        >
                                            Mark Pending
                                        </button>

                                    </div>

                                </article>
                            );
                        })}

                    </div>

                )}

            </div>

        </main>
    );
}

export default History;
