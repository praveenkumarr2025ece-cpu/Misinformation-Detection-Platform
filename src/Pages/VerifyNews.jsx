
import { useEffect, useState } from 'react';

import {
    FileSearch,
    FileText,
    Link as LinkIcon,
    CheckCircle,
    Clock,
    ShieldAlert,
    Send,
    Newspaper,
    AlertCircle,
    Loader2,
    Trash2,
    Edit
} from 'lucide-react';

import API from '../api/axios';

function VerifyNews() {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [source, setSource] = useState('');

    const [articles, setArticles] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingArticleId, setDeletingArticleId] = useState(null);

    // Edit article state
    const [editingArticleId, setEditingArticleId] = useState(null);
    const [editingStatus, setEditingStatus] = useState('');

    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    const MAX_CONTENT_LENGTH = 5000;

    // Validate source URL
    const isValidURL = (url) => {
        try {
            const parsedURL = new URL(url);

            return (
                parsedURL.protocol === 'http:' ||
                parsedURL.protocol === 'https:'
            );
        } catch {
            return false;
        }
    };

    // Fetch logged-in user's articles
    const fetchArticles = async () => {
        try {
            setLoading(true);

            const token = localStorage.getItem('token');

            if (!token) {
                throw new Error('Please login first to view your articles.');
            }

            const response = await API.get('/articles/my-articles', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setArticles(response.data.data || []);

        } catch (error) {
            console.error('Error fetching articles:', error);

            setMessageType('error');

            setMessage(
                error.response?.data?.message ||
                error.message ||
                'Unable to load articles. Please try again.'
            );

        } finally {
            setLoading(false);
        }
    };

    // Load articles when page opens
    useEffect(() => {
        fetchArticles();
    }, []);

    // Start editing an article
    const handleEditArticle = (article) => {
        setEditingArticleId(article._id);

        setTitle(article.title || '');
        setContent(article.content || '');
        setSource(article.source || '');
        setEditingStatus(article.status || 'Pending');

        setMessage('');
        setMessageType('');

        // Scroll to the form
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // Cancel editing
    const handleCancelEdit = () => {
        setEditingArticleId(null);
        setEditingStatus('');

        setTitle('');
        setContent('');
        setSource('');

        setMessage('');
        setMessageType('');
    };

    // Submit new article OR update existing article
    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage('');
        setMessageType('');

        if (!title.trim() || !content.trim() || !source.trim()) {
            setMessageType('error');
            setMessage('Please fill in all fields.');
            return;
        }

        if (title.trim().length > 200) {
            setMessageType('error');
            setMessage('Title cannot exceed 200 characters.');
            return;
        }

        if (content.trim().length > MAX_CONTENT_LENGTH) {
            setMessageType('error');
            setMessage('Article content cannot exceed 5000 characters.');
            return;
        }

        if (!isValidURL(source.trim())) {
            setMessageType('error');
            setMessage('Please enter a valid HTTP or HTTPS source URL.');
            return;
        }

        const token = localStorage.getItem('token');

        if (!token) {
            setMessageType('error');
            setMessage('Please login first.');
            return;
        }

        try {
            setSubmitting(true);

            const articleData = {
                title: title.trim(),
                content: content.trim(),
                source: source.trim()
            };

            // UPDATE EXISTING ARTICLE
            if (editingArticleId) {
                const response = await API.put(
                    `/articles/${editingArticleId}`,
                    {
                        ...articleData,
                        status: editingStatus
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const updatedArticle = response.data.data;

                console.log('ARTICLE UPDATE SUCCESS:', response.data);

                // Update article in frontend state
                setArticles((previousArticles) =>
                    previousArticles.map((article) =>
                        article._id === editingArticleId
                            ? updatedArticle
                            : article
                    )
                );

                // Notify other components
                window.dispatchEvent(new Event('articlesUpdated'));

                setEditingArticleId(null);
                setEditingStatus('');

                setTitle('');
                setContent('');
                setSource('');

                setMessageType('success');
                setMessage('Article updated successfully!');

            } else {
                // CREATE NEW ARTICLE
                const response = await API.post(
                    '/articles',
                    articleData,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const newArticle = response.data.data;

                console.log('ARTICLE API SUCCESS:', response.data);

                // Update article list
                setArticles((previousArticles) => [
                    newArticle,
                    ...previousArticles
                ]);

                // Notify other components
                window.dispatchEvent(new Event('articlesUpdated'));

                // Create notification in MongoDB
                try {
                    const notificationResponse = await API.post(
                        '/notifications',
                        {
                            title: 'Article submitted',
                            message: `Your article "${newArticle.title}" has been submitted successfully and is pending verification.`,
                            type: 'Info'
                        },
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                    console.log(
                        'NOTIFICATION API SUCCESS:',
                        notificationResponse.data
                    );

                } catch (notificationError) {
                    console.error(
                        'NOTIFICATION API ERROR:',
                        notificationError.response?.data ||
                        notificationError.message
                    );

                    console.error(
                        'NOTIFICATION STATUS:',
                        notificationError.response?.status
                    );
                }

                // Clear form
                setTitle('');
                setContent('');
                setSource('');

                setMessageType('success');

                setMessage(
                    'Article submitted successfully! It is now pending verification.'
                );
            }

        } catch (error) {
            console.error('ARTICLE SAVE ERROR:', error);

            if (error.response?.status === 401) {
                setMessageType('error');
                setMessage('Your session has expired. Please login again.');
            } else {
                setMessageType('error');

                setMessage(
                    error.response?.data?.message ||
                    error.message ||
                    'Unable to save article. Please try again.'
                );
            }

        } finally {
            setSubmitting(false);
        }
    };

    // Delete article
    const handleDeleteArticle = async (articleId) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to permanently delete this article?'
        );

        if (!confirmDelete) {
            return;
        }

        try {
            setDeletingArticleId(articleId);

            setMessage('');
            setMessageType('');

            const token = localStorage.getItem('token');

            if (!token) {
                throw new Error('Please login first.');
            }

            const response = await API.delete(
                `/articles/${articleId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log('ARTICLE DELETE RESPONSE:', response.data);

            if (response.data.success) {
                setArticles((previousArticles) =>
                    previousArticles.filter(
                        (article) => article._id !== articleId
                    )
                );

                // Cancel edit if the edited article was deleted
                if (editingArticleId === articleId) {
                    handleCancelEdit();
                }

                window.dispatchEvent(new Event('articlesUpdated'));

                setMessageType('success');
                setMessage('Article deleted successfully!');
            }

        } catch (error) {
            console.error(
                'ARTICLE DELETE ERROR:',
                error.response?.data || error.message
            );

            setMessageType('error');

            setMessage(
                error.response?.data?.message ||
                error.message ||
                'Unable to delete article. Please try again.'
            );

        } finally {
            setDeletingArticleId(null);
        }
    };

    // Get status icon
    const getStatusIcon = (status) => {
        switch (status) {
            case 'Verified':
                return <CheckCircle size={16} />;

            case 'Fake News':
                return <ShieldAlert size={16} />;

            case 'Under Review':
                return <FileSearch size={16} />;

            default:
                return <Clock size={16} />;
        }
    };

    // Get status styling
    const getStatusStyle = (status) => {
        switch (status) {
            case 'Verified':
                return 'bg-green-100 text-green-700';

            case 'Fake News':
                return 'bg-red-100 text-red-700';

            case 'Under Review':
                return 'bg-yellow-100 text-yellow-700';

            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">

            {/* Page Heading */}
            <div className="mb-8">
                <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                        <FileSearch size={28} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Verify News
                        </h1>

                        <p className="text-sm text-slate-500">
                            Submit news articles for verification
                        </p>
                    </div>

                </div>
            </div>

            {/* Submission / Update Form */}
            <div className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-slate-900">
                        {editingArticleId ? 'Edit Article' : 'Submit an Article'}
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        {editingArticleId
                            ? 'Modify your article details and save the changes.'
                            : 'Enter the article details and its original source.'
                        }
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Title */}
                    <div>
                        <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                            <FileText size={17} />
                            Article Title
                        </label>

                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Enter the news headline"
                            maxLength={200}
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        <p className="mt-1 text-right text-xs text-slate-400">
                            {title.length}/200
                        </p>
                    </div>

                    {/* Content */}
                    <div>
                        <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                            <Newspaper size={17} />
                            Article Content
                        </label>

                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Paste the news article content here..."
                            rows={6}
                            maxLength={MAX_CONTENT_LENGTH}
                            className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        <p className="mt-1 text-right text-xs text-slate-400">
                            {content.length}/{MAX_CONTENT_LENGTH}
                        </p>
                    </div>

                    {/* Source URL */}
                    <div>
                        <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                            <LinkIcon size={17} />
                            Source URL
                        </label>

                        <input
                            type="url"
                            value={source}
                            onChange={(e) => setSource(e.target.value)}
                            placeholder="https://example.com/news"
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {/* Message */}
                    {message && (
                        <div
                            className={`flex items-start gap-2 rounded-lg p-3 text-sm ${
                                messageType === 'success'
                                    ? 'bg-green-50 text-green-700'
                                    : 'bg-red-50 text-red-700'
                            }`}
                        >
                            {messageType === 'success' ? (
                                <CheckCircle size={18} />
                            ) : (
                                <AlertCircle size={18} />
                            )}

                            <span>{message}</span>
                        </div>
                    )}

                    {/* Submit / Update Button */}
                    <div className="flex flex-wrap gap-3">

                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    {editingArticleId ? 'Updating...' : 'Submitting...'}
                                </>
                            ) : (
                                <>
                                    <Send size={18} />
                                    {editingArticleId ? 'Update Article' : 'Submit Article'}
                                </>
                            )}
                        </button>

                        {/* Cancel Edit Button */}
                        {editingArticleId && (
                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                disabled={submitting}
                                className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                        )}

                    </div>

                </form>
            </div>

            {/* Submitted Articles */}
            <div>

                <div className="mb-5 flex items-center justify-between">

                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Submitted Articles
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Your articles retrieved from the backend database
                        </p>
                    </div>

                    <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
                        {articles.length} Articles
                    </span>

                </div>

                {loading ? (

                    <div className="flex items-center justify-center gap-2 rounded-xl border bg-white p-10 text-slate-500">
                        <Loader2 className="animate-spin" size={20} />
                        Loading articles...
                    </div>

                ) : articles.length === 0 ? (

                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">

                        <Newspaper
                            size={40}
                            className="mx-auto mb-3 text-slate-400"
                        />

                        <h3 className="font-semibold text-slate-700">
                            No articles submitted yet
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Submit your first article using the form above.
                        </p>

                    </div>

                ) : (

                    <div className="space-y-4">

                        {articles.map((article) => (

                            <div
                                key={article._id}
                                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                            >

                                <div className="flex flex-col justify-between gap-3 md:flex-row">

                                    <div className="min-w-0 flex-1">

                                        <h3 className="font-semibold text-slate-900">
                                            {article.title}
                                        </h3>

                                        <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-slate-600">
                                            {article.content}
                                        </p>

                                        <a
                                            href={article.source}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-3 inline-flex items-center gap-2 break-all text-sm text-blue-600 hover:underline"
                                        >
                                            <LinkIcon size={15} />
                                            {article.source}
                                        </a>

                                        <p className="mt-3 text-xs text-slate-400">
                                            Submitted: {
                                                article.submittedAt
                                                    ? new Date(article.submittedAt).toLocaleString()
                                                    : 'Date unavailable'
                                            }
                                        </p>

                                    </div>

                                    {/* Status and Action Buttons */}
                                    <div className="flex shrink-0 flex-col items-start gap-3 md:items-end">

                                        <span
                                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(article.status)}`}
                                        >
                                            {getStatusIcon(article.status)}
                                            {article.status || 'Pending'}
                                        </span>

                                        {/* Edit Button */}
                                        <button
                                            type="button"
                                            onClick={() => handleEditArticle(article)}
                                            disabled={submitting || deletingArticleId === article._id}
                                            className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <Edit size={16} />
                                            Edit
                                        </button>

                                        {/* Delete Button */}
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteArticle(article._id)}
                                            disabled={deletingArticleId === article._id || submitting}
                                            className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {deletingArticleId === article._id ? (
                                                <Loader2
                                                    size={16}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <Trash2 size={16} />
                                            )}

                                            {deletingArticleId === article._id
                                                ? 'Deleting...'
                                                : 'Delete'}
                                        </button>

                                    </div>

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
