
import { useEffect, useState } from 'react';

import {
    FileText,
    Clock,
    CheckCircle,
    ShieldAlert,
    Eye,
    BarChart3,
    CalendarDays
} from 'lucide-react';

import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend
} from 'recharts';

function getSavedArticles() {
    try {
        const saved = JSON.parse(localStorage.getItem('articles') || '[]');
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function Reports() {
    const [articles, setArticles] = useState(getSavedArticles);

    // Refresh reports when articles change.
    useEffect(() => {
        const refreshArticles = () => {
            setArticles(getSavedArticles());
        };

        window.addEventListener('storage', refreshArticles);
        window.addEventListener('notificationsUpdated', refreshArticles);

        return () => {
            window.removeEventListener('storage', refreshArticles);
            window.removeEventListener('notificationsUpdated', refreshArticles);
        };
    }, []);

    const totalArticles = articles.length;

    const pendingArticles = articles.filter(
        article => article.status === 'Pending'
    ).length;

    const verifiedArticles = articles.filter(
        article => article.status === 'Verified'
    ).length;

    const fakeArticles = articles.filter(
        article => article.status === 'Fake News'
    ).length;

    const reviewArticles = articles.filter(
        article => article.status === 'Under Review'
    ).length;

    const reportCards = [
        {
            title: 'Total Articles',
            count: totalArticles,
            icon: FileText,
            color: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
        },
        {
            title: 'Pending',
            count: pendingArticles,
            icon: Clock,
            color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300'
        },
        {
            title: 'Verified',
            count: verifiedArticles,
            icon: CheckCircle,
            color: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
        },
        {
            title: 'Fake News',
            count: fakeArticles,
            icon: ShieldAlert,
            color: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
        },
        {
            title: 'Under Review',
            count: reviewArticles,
            icon: Eye,
            color: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
        }
    ];

    const chartData = [
        { name: 'Pending', value: pendingArticles, color: '#EAB308' },
        { name: 'Verified', value: verifiedArticles, color: '#22C55E' },
        { name: 'Fake News', value: fakeArticles, color: '#EF4444' },
        { name: 'Under Review', value: reviewArticles, color: '#A855F7' }
    ].filter(item => item.value > 0);

    const recentArticles = [...articles]
        .sort((a, b) => {
            return new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0);
        })
        .slice(0, 5);

    const formatDate = (date) => {
        if (!date) return 'Date unavailable';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Date unavailable';
        }

        return parsedDate.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Verified':
                return 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300';

            case 'Fake News':
                return 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300';

            case 'Under Review':
                return 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300';

            default:
                return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300';
        }
    };

    return (
        <main className="flex-1 min-w-0 min-h-screen overflow-x-hidden bg-background text-foreground p-4 md:p-8">

            {/* Page Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        <BarChart3 size={25} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold">
                            Reports & Analytics
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Monitor article submissions and verification statistics.
                        </p>
                    </div>
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">

                {reportCards.map((report) => {
                    const Icon = report.icon;

                    return (
                        <div
                            key={report.title}
                            className="min-w-0 rounded-xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <p className="text-sm font-medium text-muted-foreground">
                                    {report.title}
                                </p>

                                <div className={`shrink-0 rounded-lg p-3 ${report.color}`}>
                                    <Icon size={21} />
                                </div>
                            </div>

                            <p className="mt-4 text-3xl font-bold tabular-nums">
                                {report.count}
                            </p>
                        </div>
                    );
                })}

            </div>

            {/* Chart and Summary */}
            <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">

                {/* Doughnut Chart */}
                <section className="min-w-0 rounded-xl border border-border bg-card p-5 shadow-sm md:p-6">

                    <h2 className="flex items-center gap-2 text-lg font-semibold">
                        <BarChart3 size={20} />
                        Verification Distribution
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Breakdown of submitted articles by status.
                    </p>

                    {totalArticles === 0 ? (
                        <div className="flex h-72 flex-col items-center justify-center text-center">
                            <FileText size={42} className="text-muted-foreground" />

                            <p className="mt-3 font-medium">
                                No data available
                            </p>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Submit an article to see your analytics.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-5 h-72 min-w-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="45%"
                                        innerRadius={65}
                                        outerRadius={100}
                                        paddingAngle={4}
                                    >
                                        {chartData.map((entry) => (
                                            <Cell
                                                key={entry.name}
                                                fill={entry.color}
                                            />
                                        ))}
                                    </Pie>

                                    <Tooltip />

                                    <Legend
                                        verticalAlign="bottom"
                                        height={45}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </section>

                {/* Verification Summary */}
                <section className="min-w-0 rounded-xl border border-border bg-card p-5 shadow-sm md:p-6">

                    <h2 className="text-lg font-semibold">
                        Verification Summary
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Overall status of your submitted articles.
                    </p>

                    <div className="mt-6 space-y-5">

                        <div>
                            <div className="mb-2 flex justify-between gap-3 text-sm">
                                <span className="text-muted-foreground">
                                    Verified Articles
                                </span>

                                <span className="font-semibold">
                                    {verifiedArticles}
                                </span>
                            </div>

                            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                                <div
                                    className="h-full rounded-full bg-green-500 transition-all"
                                    style={{
                                        width: `${totalArticles ? (verifiedArticles / totalArticles) * 100 : 0}%`
                                    }}
                                />
                            </div>
                        </div>

                        <div>
                            <div className="mb-2 flex justify-between gap-3 text-sm">
                                <span className="text-muted-foreground">
                                    Fake News
                                </span>

                                <span className="font-semibold">
                                    {fakeArticles}
                                </span>
                            </div>

                            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                                <div
                                    className="h-full rounded-full bg-red-500 transition-all"
                                    style={{
                                        width: `${totalArticles ? (fakeArticles / totalArticles) * 100 : 0}%`
                                    }}
                                />
                            </div>
                        </div>

                        <div>
                            <div className="mb-2 flex justify-between gap-3 text-sm">
                                <span className="text-muted-foreground">
                                    Pending Articles
                                </span>

                                <span className="font-semibold">
                                    {pendingArticles}
                                </span>
                            </div>

                            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                                <div
                                    className="h-full rounded-full bg-yellow-500 transition-all"
                                    style={{
                                        width: `${totalArticles ? (pendingArticles / totalArticles) * 100 : 0}%`
                                    }}
                                />
                            </div>
                        </div>

                        <div>
                            <div className="mb-2 flex justify-between gap-3 text-sm">
                                <span className="text-muted-foreground">
                                    Under Review
                                </span>

                                <span className="font-semibold">
                                    {reviewArticles}
                                </span>
                            </div>

                            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                                <div
                                    className="h-full rounded-full bg-purple-500 transition-all"
                                    style={{
                                        width: `${totalArticles ? (reviewArticles / totalArticles) * 100 : 0}%`
                                    }}
                                />
                            </div>
                        </div>

                    </div>

                    <div className="mt-7 rounded-lg bg-muted/60 p-4">
                        <p className="text-sm text-muted-foreground">
                            Total articles submitted
                        </p>

                        <p className="mt-1 text-2xl font-bold">
                            {totalArticles}
                        </p>
                    </div>

                </section>
            </div>

            {/* Recent Activity */}
            <section className="mt-8 rounded-xl border border-border bg-card p-5 shadow-sm md:p-6">

                <div className="mb-5 flex items-center gap-2">
                    <CalendarDays size={21} />

                    <div>
                        <h2 className="text-lg font-semibold">
                            Recent Article Activity
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Your five most recently submitted articles.
                        </p>
                    </div>
                </div>

                {recentArticles.length === 0 ? (
                    <div className="py-10 text-center">
                        <FileText
                            size={40}
                            className="mx-auto text-muted-foreground"
                        />

                        <p className="mt-3 font-medium">
                            No recent activity
                        </p>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Your submitted articles will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {recentArticles.map((article, index) => (
                            <div
                                key={article.id || `${article.title}-${index}`}
                                className="flex min-w-0 flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex min-w-0 items-start gap-3">
                                    <div className="shrink-0 rounded-lg bg-muted p-2">
                                        <FileText
                                            size={19}
                                            className="text-muted-foreground"
                                        />
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="break-words font-medium">
                                            {article.title || 'Untitled Article'}
                                        </h3>

                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Submitted on {formatDate(article.submittedAt)}
                                        </p>
                                    </div>
                                </div>

                                <span
                                    className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(article.status)}`}
                                >
                                    {article.status || 'Pending'}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

            </section>

        </main>
    );
}

export default Reports;
