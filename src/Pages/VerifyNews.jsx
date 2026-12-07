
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
    Edit,
    ImagePlus,
    X,
    Sparkles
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

    // AI article analysis state
    const [analyzing, setAnalyzing] = useState(false);
    const [aiAnalysis, setAiAnalysis] = useState(null);
    const [aiError, setAiError] = useState('');

    // Image states
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [imagePublicId, setImagePublicId] = useState('');

    // Edit article state
    const [editingArticleId, setEditingArticleId] = useState(null);
    const [editingStatus, setEditingStatus] = useState('');

    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    const MAX_CONTENT_LENGTH = 5000;
    const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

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

    // Analyze the current article using backend OpenRouter endpoint
    const handleAnalyzeArticle = async () => {
        setAiError('');
        setAiAnalysis(null);

        if (!title.trim() || !content.trim()) {
            setAiError(
                'Please enter both the article title and content before analysis.'
            );
            return;
        }

        if (title.trim().length > 200) {
            setAiError('Title cannot exceed 200 characters.');
            return;
        }

        if (content.trim().length > MAX_CONTENT_LENGTH) {
            setAiError('Article content cannot exceed 5000 characters.');
            return;
        }

        try {
            setAnalyzing(true);

            const response = await API.post('/ai/analyze', {
                title: title.trim(),
                content: content.trim()
            });

            if (!response.data.success || !response.data.analysis) {
                throw new Error(
                    response.data.message ||
                    'Unable to analyze this article.'
                );
            }

            setAiAnalysis(response.data.analysis);

        } catch (error) {
            console.error(
                'AI ARTICLE ANALYSIS ERROR:',
                error.response?.data || error.message
            );

            setAiError(
                error.response?.data?.message ||
                error.message ||
                'AI analysis failed. Please try again.'
            );

        } finally {
            setAnalyzing(false);
        }
    };

    // Reset image selection
    const resetImage = () => {
        if (imagePreview.startsWith('blob:')) {
            URL.revokeObjectURL(imagePreview);
        }

        setSelectedImage(null);
        setImagePreview('');
        setImageUrl('');
        setImagePublicId('');
    };

    // Select image and show preview
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setMessageType('error');
            setMessage('Please select a valid image file.');
            e.target.value = '';
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            setMessageType('error');
            setMessage('Image size must be less than 5 MB.');
            e.target.value = '';
            return;
        }

        if (imagePreview.startsWith('blob:')) {
            URL.revokeObjectURL(imagePreview);
        }

        setSelectedImage(file);
        setImagePreview(URL.createObjectURL(file));

        setMessage('');
        setMessageType('');
    };

    // Upload selected image to Cloudinary
    const uploadSelectedImage = async (token) => {
        if (!selectedImage) {
            return {
                url: imageUrl,
                publicId: imagePublicId
            };
        }

        const formData = new FormData();

        formData.append('image', selectedImage);

        const response = await API.post(
            '/upload/image',
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.data.success || !response.data.image) {
            throw new Error('Image upload failed. Please try again.');
        }

        return {
            url: response.data.image.url,
            publicId: response.data.image.publicId
        };
    };

    // Start editing an article
    const handleEditArticle = (article) => {
        resetImage();

        setEditingArticleId(article._id);
        setAiAnalysis(null);
        setAiError('');

        setTitle(article.title || '');
        setContent(article.content || '');
        setSource(article.source || '');
        setEditingStatus(article.status || 'Pending');

        // Keep the existing image while editing
        setImageUrl(article.imageUrl || '');
        setImagePublicId(article.imagePublicId || '');
        setImagePreview(article.imageUrl || '');

        setMessage('');
        setMessageType('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // Cancel editing
    const handleCancelEdit = () => {
        resetImage();

        setEditingArticleId(null);
        setEditingStatus('');
        setAiAnalysis(null);
        setAiError('');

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

            // First upload the selected image
            const uploadedImage = await uploadSelectedImage(token);

            const articleData = {
                title: title.trim(),
                content: content.trim(),
                source: source.trim(),
                imageUrl: uploadedImage.url || '',
                imagePublicId: uploadedImage.publicId || ''
            };

            // UPDATE EXISTING ARTICLE
            if (editingArticleId) {
                const response = await API.put(
                    `/articles/${editingArticleId}`,
                    articleData,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const updatedArticle = response.data.data;

                console.log('ARTICLE UPDATE SUCCESS:', response.data);

                setArticles((previousArticles) =>
                    previousArticles.map((article) =>
                        article._id === editingArticleId
                            ? updatedArticle
                            : article
                    )
                );

                window.dispatchEvent(new Event('articlesUpdated'));

                setEditingArticleId(null);
                setEditingStatus('');
                setAiAnalysis(null);
                setAiError('');

                setTitle('');
                setContent('');
                setSource('');

                resetImage();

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

                setArticles((previousArticles) => [
                    newArticle,
                    ...previousArticles
                ]);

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
                setAiAnalysis(null);
                setAiError('');
                setTitle('');
                setContent('');
                setSource('');

                resetImage();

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
                            onChange={(e) => {
                                setTitle(e.target.value);
                                setAiAnalysis(null);
                                setAiError('');
                            }}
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
                            onChange={(e) => {
                                setContent(e.target.value);
                                setAiAnalysis(null);
                                setAiError('');
                            }}
                            placeholder="Paste the news article content here..."
                            rows={6}
                            maxLength={MAX_CONTENT_LENGTH}
                            className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        <p className="mt-1 text-right text-xs text-slate-400">
                            {content.length}/{MAX_CONTENT_LENGTH}
                        </p>
                    </div>

                    {/* AI Article Analysis */}
                    <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                                    <Sparkles size={18} className="text-violet-600" />
                                    AI-Powered Article Analysis
                                </h3>

                                <p className="mt-1 text-sm text-slate-600">
                                    Get an AI assessment of the article before submitting it.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleAnalyzeArticle}
                                disabled={analyzing || submitting}
                                className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {analyzing ? (
                                    <>
                                        <Loader2 size={17} className="animate-spin" />
                                        Analyzing...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles size={17} />
                                        Analyze with AI
                                    </>
                                )}
                            </button>
                        </div>

                        {aiError && (
                            <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                                <span>{aiError}</span>
                            </div>
                        )}

                        {aiAnalysis && (
                            <div className="mt-4 space-y-4 rounded-xl border border-slate-200 bg-white p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h4 className="font-semibold text-slate-900">
                                        AI Analysis Result
                                    </h4>

                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                        aiAnalysis.assessment === 'Likely Reliable'
                                            ? 'bg-green-100 text-green-700'
                                            : aiAnalysis.assessment === 'Potentially Misleading'
                                                ? 'bg-red-100 text-red-700'
                                                : 'bg-amber-100 text-amber-800'
                                    }`}>
                                        {aiAnalysis.assessment}
                                    </span>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        Summary
                                    </p>

                                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                                        {aiAnalysis.summary}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        AI Explanation
                                    </p>

                                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                                        {aiAnalysis.reasoning}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        Warning Signs
                                    </p>

                                    {Array.isArray(aiAnalysis.warningSigns) && aiAnalysis.warningSigns.length > 0 ? (
                                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                                            {aiAnalysis.warningSigns.map((warning, index) => (
                                                <li key={`${index}-${warning}`}>
                                                    {warning}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="mt-1 text-sm text-slate-600">
                                            No specific warning signs were identified in the supplied text.
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-wrap gap-2 text-sm">
                                    <span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-700">
                                        Confidence: <strong>{aiAnalysis.confidence}</strong>
                                    </span>
                                </div>

                                <div className="rounded-lg bg-amber-50 p-3">
                                    <p className="text-sm font-semibold text-amber-900">
                                        Important limitation
                                    </p>

                                    <p className="mt-1 text-sm text-amber-800">
                                        {aiAnalysis.limitations}
                                    </p>
                                </div>

                                <p className="text-xs text-slate-500">
                                    AI analysis is advisory only. It does not independently verify facts or change the article's verification status. An admin must make the final decision.
                                </p>
                            </div>
                        )}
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

                    {/* Image Upload */}
                    <div>
                        <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                            <ImagePlus size={17} />
                            Article Image
                        </label>

                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            disabled={submitting}
                            className="block w-full cursor-pointer rounded-lg border border-slate-300 bg-white text-sm text-slate-600 file:mr-4 file:cursor-pointer file:border-0 file:bg-blue-50 file:px-4 file:py-3 file:font-medium file:text-blue-700 hover:file:bg-blue-100"
                        />

                        <p className="mt-2 text-xs text-slate-500">
                            Select JPG, PNG or another image format. Maximum size: 5 MB.
                        </p>

                        {/* Image Preview */}
                        {imagePreview && (
                            <div className="mt-4 max-w-sm">
                                <div className="mb-2 flex items-center justify-between">
                                    <p className="text-sm font-medium text-slate-700">
                                        Image Preview
                                    </p>

                                    <button
                                        type="button"
                                        onClick={resetImage}
                                        disabled={submitting}
                                        className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700 disabled:opacity-50"
                                    >
                                        <X size={16} />
                                        Remove
                                    </button>
                                </div>

                                <img
                                    src={imagePreview}
                                    alt="Article preview"
                                    className="max-h-64 w-full rounded-xl border border-slate-200 object-contain"
                                />
                            </div>
                        )}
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

                                        {/* Article Image */}
                                        {article.imageUrl && (
                                            <img
                                                src={article.imageUrl}
                                                alt={article.title}
                                                className="mt-3 max-h-72 w-full max-w-lg rounded-xl border border-slate-200 object-contain"
                                            />
                                        )}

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
