
import { useEffect, useState } from 'react';
import {
    FileSearch,
    FileText,
    Link as LinkIcon,
    CheckCircle,
    Clock,
    ShieldAlert,
    Send,
    Newspaper
} from 'lucide-react';

const MAX_CONTENT_LENGTH = 5000;

function getSavedArticles() {
    try {
        return JSON.parse(localStorage.getItem('articles') || '[]');
    } catch {
        return [];
    }
}

function VerifyNews() {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [source, setSource] = useState('');
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');

    const [articles, setArticles] = useState(getSavedArticles);

    useEffect(() => {
        const updateArticles = () => {
            setArticles(getSavedArticles());
        };

        window.addEventListener('storage', updateArticles);

        return () => {
            window.removeEventListener('storage', updateArticles);
        };
    }, []);

    const isValidURL = (url) => {
        try {
            const parsedURL = new URL(url);
            return ['http:', 'https:'].includes(parsedURL.protocol);
        } catch {
            return false;
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!title.trim() || !content.trim() || !source.trim()) {
            setMessageType('error');
            setMessage('Please fill in all fields.');
            return;
        }

        if (!isValidURL(source.trim())) {
            setMessageType('error');
            setMessage('Please enter a valid HTTP or HTTPS source URL.');
            return;
        }

        const newArticle = {
            id: Date.now(),
            title: title.trim(),
            content: content.trim(),
            source: source.trim(),
            status: 'Pending',
            submittedAt: new Date().toISOString()
        };

        const updatedArticles = [newArticle, ...articles];

        setArticles(updatedArticles);
        localStorage.setItem('articles', JSON.stringify(updatedArticles));

        // Add notification
        try {
            const savedNotifications = JSON.parse(
                localStorage.getItem('truthLensNotifications') || '[]'
            );

            const newNotification = {
                id: Date.now(),
                message: 'New article submitted',
                articleTitle: newArticle.title,
                type: 'submission',
                createdAt: new Date().toISOString(),
                read: false
            };

            localStorage.setItem(
                'truthLensNotifications',
                JSON.stringify([newNotification, ...savedNotifications])
            );

            window.dispatchEvent(new Event('notificationsUpdated'));
        } catch (error) {
            console.error('Notification error:', error);
        }

        setTitle('');
        setContent('');
        setSource('');

        setMessageType('success');
        setMessage('Article submitted successfully! It is now pending verification.');
    };

    const getStatusStyle = (status) => {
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
    };

    const getStatusIcon = (status) => {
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
    };

    const formatDate = (date) => {
        if (!date) return 'Date unavailable';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Date unavailable';
        }

        return parsedDate.toLocaleString();
    };

    const pendingCount = articles.filter(
        article => article.status === 'Pending'
    ).length;

    const verifiedCount = articles.filter(
        article => article.status === 'Verified'
    ).length;

    return (
        <div className="w-full min-w-0 max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">

            {/* Page Header */}
            <div className="mb-7 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                        <FileSearch className="shrink-0 text-blue-600" />
                        Verify News
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Submit news articles for verification and review.
                    </p>
                </div>

                <div className="flex w-fit items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                    <Newspaper size={18} />
                    News Verification
                </div>
            </div>

            {/* Statistics */}
            <div className="mb-8 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Total Submissions
                        </p>
                        <FileText className="shrink-0 text-blue-600" size={22} />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                        {articles.length}
                    </h2>
                </div>

                <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Pending Articles
                        </p>
                        <Clock className="shrink-0 text-yellow-500" size={22} />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                        {pendingCount}
                    </h2>
                </div>

                <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Verified Articles
                        </p>
                        <CheckCircle className="shrink-0 text-green-600" size={22} />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                        {verifiedCount}
                    </h2>
                </div>
            </div>

            {/* Submission Form */}
            <div className="mb-8 min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-7">

                <div className="mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                        Submit a News Article
                    </h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Enter the article details below.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Title */}
                    <div className="min-w-0">
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Article Title
                        </label>

                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            maxLength={200}
                            placeholder="Enter the news headline"
                            className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:ring-blue-900"
                        />

                        <p className="mt-1 text-right text-xs text-gray-400">
                            {title.length}/200
                        </p>
                    </div>

                    {/* Content */}
                    <div className="min-w-0">
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Article Content
                        </label>

                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            maxLength={MAX_CONTENT_LENGTH}
                            rows={6}
                            placeholder="Paste the news article content here..."
                            className="w-full min-w-0 resize-y rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:ring-blue-900"
                        />

                        <p className="mt-1 text-right text-xs text-gray-400">
                            {content.length}/{MAX_CONTENT_LENGTH}
                        </p>
                    </div>

                    {/* Source */}
                    <div className="min-w-0">
                        <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                            <LinkIcon size={16} />
                            Source URL
                        </label>

                        <input
                            type="url"
                            value={source}
                            onChange={(e) => setSource(e.target.value)}
                            placeholder="https://example.com/news-article"
                            className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:ring-blue-900"
                        />
                    </div>

                    {/* Message */}
                    {message && (
                        <div
                            className={`break-words rounded-lg p-3 text-sm ${
                                messageType === 'success'
                                    ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                    : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            }`}
                        >
                            {message}
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700 sm:w-auto"
                    >
                        <Send size={17} />
                        Submit Article
                    </button>

                </form>
            </div>

            {/* Submitted Articles */}
            <div className="min-w-0">

                <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Submitted Articles
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Articles submitted for verification.
                        </p>
                    </div>

                    <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                        {articles.length} Articles
                    </span>
                </div>

                {articles.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center dark:border-gray-700 dark:bg-gray-800">
                        <Newspaper size={40} className="mx-auto text-gray-400" />

                        <h3 className="mt-3 font-semibold text-gray-800 dark:text-white">
                            No Articles Yet
                        </h3>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Your submitted articles will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">

                        {articles.map((article) => (
                            <div
                                key={article.id}
                                className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800"
                            >
                                <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

                                    <h3 className="min-w-0 break-words text-lg font-semibold text-gray-900 dark:text-white">
                                        {article.title}
                                    </h3>

                                    <span
                                        className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(article.status)}`}
                                    >
                                        {getStatusIcon(article.status)}
                                        {article.status || 'Pending'}
                                    </span>
                                </div>

                                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-gray-600 dark:text-gray-300">
                                    {article.content}
                                </p>

                                <div className="mt-5 flex min-w-0 flex-col gap-3 border-t border-gray-100 pt-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">

                                    <a
                                        href={article.source}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex min-w-0 max-w-full items-center gap-2 text-sm text-blue-600 hover:underline dark:text-blue-400"
                                    >
                                        <LinkIcon size={15} className="shrink-0" />
                                        <span className="truncate">
                                            Open Source
                                        </span>
                                    </a>

                                    <span className="break-words text-xs text-gray-400">
                                        {formatDate(article.submittedAt)}
                                    </span>

                                </div>
                            </div>
                        ))}

                    </div>
                )}
            </div>

        </div>
    );
}

export default VerifyNews;
