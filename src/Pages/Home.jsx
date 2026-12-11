
import { useEffect, useState } from 'react';

import {
    Clock,
    CheckCircle,
    ShieldAlert,
    FileText,
    Newspaper
} from 'lucide-react';

import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent
} from '../components/ui/card';

import ActivityCard from '../components/Dashboard/ActivityCard';

import { getReportSummary } from '../api/reportAPI';

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from 'recharts';


function StatCard({
    title,
    count,
    description,
    Icon,
    color,
    iconColor
}) {
    return (
        <Card className="group relative overflow-hidden border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-gray-700 dark:bg-gray-800">

            <div className={`absolute left-0 top-0 h-1 w-full ${color}`} />

            <CardHeader className="flex flex-row items-center justify-between pb-2">

                <div>
                    <CardDescription>{title}</CardDescription>

                    <CardTitle className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                        {count}
                    </CardTitle>
                </div>

                <div className={`rounded-xl p-3 ${iconColor}`}>
                    <Icon size={24} />
                </div>

            </CardHeader>

            <CardContent>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                    {description}
                </p>
            </CardContent>

        </Card>
    );
}


function Home() {

    const [dashboard, setDashboard] = useState({
        totalArticles: 0,
        pendingArticles: 0,
        verifiedArticles: 0,
        fakeArticles: 0,
        reviewArticles: 0,
        chartData: [],
        recentArticles: []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Fetch dashboard data from backend
    useEffect(() => {

        const fetchDashboard = async () => {
            try {
                setLoading(true);
                setError('');

                const data = await getReportSummary();

                setDashboard(data);

            } catch (err) {
                console.error('Dashboard API error:', err);

                setError(
                    err.message || 'Unable to load dashboard data'
                );

            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();

    }, []);


    const {
        totalArticles,
        pendingArticles,
        verifiedArticles,
        fakeArticles,
        chartData,
        recentArticles
    } = dashboard;


    const pieColors = [
        '#EAB308',
        '#22C55E',
        '#EF4444',
        '#3B82F6'
    ];


    // Weekly data will be connected to the backend later.
    const weeklyData = [
        { day: 'Mon', submissions: 0 },
        { day: 'Tue', submissions: 0 },
        { day: 'Wed', submissions: 0 },
        { day: 'Thu', submissions: 0 },
        { day: 'Fri', submissions: 0 },
        { day: 'Sat', submissions: 0 },
        { day: 'Sun', submissions: 0 }
    ];


    const pieData = chartData.filter(
        item => item.value > 0
    );


    if (loading) {
        return (
            <div className="p-8 text-center text-gray-500">
                Loading dashboard...
            </div>
        );
    }


    return (

        <div className="w-full min-w-0 space-y-8 p-4 sm:p-6 lg:p-8">

            {/* Dashboard Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                    Dashboard Overview
                </h1>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Monitor your news verification activities and platform statistics.
                </p>
            </div>


            {error && (
                <div className="rounded-lg bg-red-100 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}


            {/* Statistics Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

                <StatCard
                    title="Total Submissions"
                    count={totalArticles}
                    description="Total articles submitted"
                    Icon={FileText}
                    color="bg-blue-500"
                    iconColor="bg-blue-100 text-blue-700"
                />

                <StatCard
                    title="Pending"
                    count={pendingArticles}
                    description="Waiting for verification"
                    Icon={Clock}
                    color="bg-yellow-500"
                    iconColor="bg-yellow-100 text-yellow-700"
                />

                <StatCard
                    title="Verified"
                    count={verifiedArticles}
                    description="Articles confirmed as genuine"
                    Icon={CheckCircle}
                    color="bg-green-500"
                    iconColor="bg-green-100 text-green-700"
                />

                <StatCard
                    title="Fake News"
                    count={fakeArticles}
                    description="Articles identified as fake"
                    Icon={ShieldAlert}
                    color="bg-red-500"
                    iconColor="bg-red-100 text-red-700"
                />

            </div>


            {/* Charts */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

                {/* Article Status Distribution */}
                <Card className="min-w-0 border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">

                    <CardHeader>
                        <CardTitle>Article Status Distribution</CardTitle>

                        <CardDescription>
                            Overview of submitted article statuses
                        </CardDescription>
                    </CardHeader>

                    <CardContent>

                        {pieData.length === 0 ? (

                            <div className="flex h-[280px] flex-col items-center justify-center text-gray-400">
                                <Newspaper size={40} />

                                <p className="mt-3 text-sm">
                                    No article data available yet.
                                </p>
                            </div>

                        ) : (

                            <div className="h-[280px] w-full">

                                <ResponsiveContainer width="100%" height="100%">

                                    <PieChart>

                                        <Pie
                                            data={pieData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={95}
                                            innerRadius={55}
                                            paddingAngle={3}
                                            label
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell
                                                    key={entry.name}
                                                    fill={pieColors[index]}
                                                />
                                            ))}
                                        </Pie>

                                        <Tooltip />

                                    </PieChart>

                                </ResponsiveContainer>

                            </div>

                        )}

                    </CardContent>
                </Card>


                {/* Weekly Submissions */}
                <Card className="min-w-0 border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">

                    <CardHeader>
                        <CardTitle>Weekly Submissions</CardTitle>

                        <CardDescription>
                            Articles submitted during the last seven days
                        </CardDescription>
                    </CardHeader>

                    <CardContent>

                        <div className="h-[280px] w-full">

                            <ResponsiveContainer width="100%" height="100%">

                                <BarChart data={weeklyData}>

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                    />

                                    <XAxis dataKey="day" />

                                    <YAxis allowDecimals={false} />

                                    <Tooltip />

                                    <Bar
                                        dataKey="submissions"
                                        fill="#3B82F6"
                                        radius={[6, 6, 0, 0]}
                                    />

                                </BarChart>

                            </ResponsiveContainer>

                        </div>

                    </CardContent>
                </Card>

            </div>


            {/* Recent Activity */}
            <Card className="border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">

                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>

                    <CardDescription>
                        Your latest submitted news articles
                    </CardDescription>
                </CardHeader>

                <CardContent>

                    {recentArticles.length === 0 ? (

                        <div className="flex flex-col items-center justify-center py-10 text-gray-400">

                            <Newspaper size={40} />

                            <p className="mt-3 text-sm">
                                No recent activity yet.
                            </p>

                        </div>

                    ) : (

                        <div className="space-y-4">

                            {recentArticles.map(article => (

                                <ActivityCard
                                    key={article._id}
                                    title={article.title}
                                    status={article.status || 'Pending'}
                                    date={article.submittedAt}
                                />

                            ))}

                        </div>

                    )}

                </CardContent>

            </Card>

        </div>
    );
}

export default Home;
