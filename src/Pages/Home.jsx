
import { useEffect, useState } from 'react';

import TaskCard from '../components/dashboard/TaskCard';
import ActivityCard from '../components/dashboard/ActivityCard';

import {
    Clock,
    CheckCircle,
    ShieldAlert,
    Loader,
    FileText
} from 'lucide-react';

import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from 'recharts';


function Home() {

    const [articles, setArticles] = useState([]);

    // Read articles from localStorage
    useEffect(() => {
        const loadArticles = () => {
            const savedArticles = JSON.parse(
                localStorage.getItem('articles') || '[]'
            );

            setArticles(savedArticles);
        };

        loadArticles();

        window.addEventListener('storage', loadArticles);

        return () => {
            window.removeEventListener('storage', loadArticles);
        };
    }, []);


    // Calculate dashboard statistics
    const pendingCount = articles.filter(
        article => article.status === 'Pending'
    ).length;

    const verifiedCount = articles.filter(
        article => article.status === 'Verified'
    ).length;

    const fakeCount = articles.filter(
        article => article.status === 'Fake News'
    ).length;

    const reviewCount = articles.filter(
        article => article.status === 'Under Review'
    ).length;


    // Pie chart data
    const pieData = [
        { name: 'Pending', value: pendingCount, color: '#EAB308' },
        { name: 'Verified', value: verifiedCount, color: '#22C55E' },
        { name: 'Fake News', value: fakeCount, color: '#EF4444' },
        { name: 'Under Review', value: reviewCount, color: '#3B82F6' }
    ].filter(item => item.value > 0);


    // Weekly verification activity
    const weeklyData = Array.from({ length: 7 }, (_, index) => {
        const date = new Date();

        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - (6 - index));

        const dateKey = date.toDateString();

        const count = articles.filter(article => {
            const submittedDate = new Date(article.submittedAt);

            return (
                !isNaN(submittedDate.getTime()) &&
                submittedDate.toDateString() === dateKey
            );
        }).length;

        return {
            day: date.toLocaleDateString('en-US', {
                weekday: 'short'
            }),
            articles: count
        };
    });


    // Recent activity
    const recentArticles = [...articles]
        .sort((a, b) =>
            new Date(b.submittedAt) - new Date(a.submittedAt)
        )
        .slice(0, 5);


    // Status colors
    const getStatusColor = (status) => {
        switch (status) {
            case 'Verified':
                return 'bg-green-100 text-green-700';

            case 'Fake News':
                return 'bg-red-100 text-red-700';

            case 'Under Review':
                return 'bg-blue-100 text-blue-700';

            default:
                return 'bg-yellow-100 text-yellow-700';
        }
    };


    // Time formatting
    const getTimeAgo = (dateValue) => {
        const date = new Date(dateValue);

        if (isNaN(date.getTime())) {
            return 'Recently submitted';
        }

        const difference = Math.max(
            0,
            Date.now() - date.getTime()
        );

        const minutes = Math.floor(difference / 60000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes} minutes ago`;

        const hours = Math.floor(minutes / 60);

        if (hours < 24) return `${hours} hours ago`;

        const days = Math.floor(hours / 24);

        return `${days} days ago`;
    };


    return (

        <main className="flex-1 min-w-0 min-h-screen p-4 md:p-8 bg-background text-foreground">

            {/* Dashboard Heading */}

            <h1 className="text-2xl font-bold mb-2">
                Welcome to TruthLens!
            </h1>

            <p className="text-muted-foreground mb-8">
                Your misinformation detection workspace.
            </p>


            {/* Statistics Cards */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">

                <TaskCard
                    title="Pending"
                    count={pendingCount}
                    description="Pending verification"
                    icon={Clock}
                    color="bg-yellow-100 text-yellow-700"
                />

                <TaskCard
                    title="Verified"
                    count={verifiedCount}
                    description="Verified articles"
                    icon={CheckCircle}
                    color="bg-green-100 text-green-700"
                />

                <TaskCard
                    title="Fake News"
                    count={fakeCount}
                    description="Detected articles"
                    icon={ShieldAlert}
                    color="bg-red-100 text-red-700"
                />

                <TaskCard
                    title="Under Review"
                    count={reviewCount}
                    description="Currently reviewing"
                    icon={Loader}
                    color="bg-blue-100 text-blue-700"
                />

            </div>


            {/* Analytics Charts */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">

                {/* Pie Chart */}

                <div className="bg-card text-card-foreground p-6 rounded-xl border border-border shadow-sm">

                    <h2 className="text-lg font-semibold mb-2">
                        Verification Distribution
                    </h2>

                    <p className="text-sm text-muted-foreground mb-4">
                        Breakdown of submitted articles by status.
                    </p>

                    {articles.length === 0 ? (

                        <div className="h-[280px] flex flex-col items-center justify-center text-muted-foreground">
                            <FileText size={40} className="mb-3 opacity-50" />
                            <p>No verification data available yet.</p>
                        </div>

                    ) : (

                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="45%"
                                    outerRadius={90}
                                    paddingAngle={3}
                                    label
                                >
                                    {pieData.map((entry) => (
                                        <Cell
                                            key={entry.name}
                                            fill={entry.color}
                                        />
                                    ))}
                                </Pie>

                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>

                    )}

                </div>


                {/* Bar Chart */}

                <div className="bg-card text-card-foreground p-6 rounded-xl border border-border shadow-sm">

                    <h2 className="text-lg font-semibold mb-2">
                        Weekly Verification Activity
                    </h2>

                    <p className="text-sm text-muted-foreground mb-4">
                        Articles submitted during the last 7 days.
                    </p>

                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={weeklyData}>

                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="var(--border)"
                            />

                            <XAxis
                                dataKey="day"
                                stroke="var(--muted-foreground)"
                            />

                            <YAxis
                                allowDecimals={false}
                                stroke="var(--muted-foreground)"
                            />

                            <Tooltip />

                            <Bar
                                dataKey="articles"
                                name="Submitted Articles"
                                fill="#6366F1"
                                radius={[6, 6, 0, 0]}
                            />

                        </BarChart>
                    </ResponsiveContainer>

                </div>

            </div>


            {/* Recent Verification Activity */}

            <div className="bg-card text-card-foreground p-6 rounded-xl shadow-sm border border-border">

                <h2 className="text-xl font-semibold mb-4">
                    Recent Verification Activity
                </h2>

                {recentArticles.length === 0 ? (

                    <div className="py-10 text-center text-muted-foreground">
                        <FileText size={36} className="mx-auto mb-3 opacity-50" />

                        <p className="font-medium">
                            No recent activity
                        </p>

                        <p className="text-sm mt-1">
                            Submit your first article to see activity here.
                        </p>
                    </div>

                ) : (

                    recentArticles.map((article) => (

                        <ActivityCard
                            key={article.id}
                            title={article.title}
                            source={`Source: ${article.source || 'Not provided'}`}
                            status={article.status}
                            time={getTimeAgo(article.submittedAt)}
                            color={getStatusColor(article.status)}
                        />

                    ))

                )}

            </div>

        </main>
    );
}

export default Home;
