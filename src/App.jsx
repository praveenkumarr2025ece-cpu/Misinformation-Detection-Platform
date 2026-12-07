
import DashboardLayout from './components/layout/DashboardLayout';
import ErrorBoundary from './components/ErrorBoundary';

import AuthPage from './Pages/AuthPage';
import NotFound from './Pages/NotFound';
import VerifyNews from './Pages/VerifyNews';
import History from './Pages/History';
import Reports from './Pages/Reports';
import Settings from './Pages/Settings';
import AdminContacts from './Pages/AdminContacts';
import AdminArticles from './Pages/AdminArticles';
import AdminDashboard from './Pages/AdminDashboard';
import AdminUsers from './Pages/AdminUsers';

import Todo from './component/Todo';
import User from './component/User';

import {
    BrowserRouter,
    Routes,
    Route,
    useLocation,
    Navigate
} from 'react-router-dom';

import Navbar from './Navbar';
import Home from './Pages/Home';
import About from './Pages/About';
import SignUp from './Pages/SignUp';
import Contact from './Pages/Contact';
import SystemBanner from './components/layout/SystemBanner';

import getUserRole from './lib/getUserRole';

// Prevent admins from accessing the article submission page
function UserOnlyRoute({ children }) {
    const userRole = getUserRole();

    if (userRole === 'admin') {
        return <Navigate to="/admin/dashboard" replace />;
    }

    return children;
}

function Layout() {
    const location = useLocation();

    const isLoginPage =
        location.pathname === '/' ||
        location.pathname === '/signin';

    return (
        <>
            {!isLoginPage && <SystemBanner />}
            {!isLoginPage && <Navbar />}

            <Routes>

                {/* Authentication */}
                <Route path="/" element={<AuthPage />} />
                <Route path="/signin" element={<AuthPage />} />

                {/* Dashboard Layout */}
                <Route element={<DashboardLayout />}>

                    <Route path="/home" element={<Home />} />

                    {/* Normal User Article Submission */}
                    <Route
                        path="/verify"
                        element={
                            <UserOnlyRoute>
                                <VerifyNews />
                            </UserOnlyRoute>
                        }
                    />

                    <Route path="/history" element={<History />} />

                    <Route path="/reports" element={<Reports />} />

                    <Route path="/settings" element={<Settings />} />

                    {/* Admin Dashboard */}
                    <Route
                        path="/admin/dashboard"
                        element={<AdminDashboard />}
                    />

                    {/* Admin Article Management */}
                    <Route
                        path="/admin/articles"
                        element={<AdminArticles />}
                    />

                    {/* Admin Contact Management */}
                    <Route
                        path="/admin/contacts"
                        element={<AdminContacts />}
                    />

                    {/* Admin User Management */}
                    <Route
                        path="/admin/users"
                        element={<AdminUsers />}
                    />

                </Route>

                {/* Other Pages */}
                <Route path="/about" element={<About />} />

                <Route path="/signup" element={<SignUp />} />

                <Route path="/contact" element={<Contact />} />

                <Route path="/todo" element={<Todo />} />

                <Route path="/user" element={<User />} />

                {/* 404 Page */}
                <Route path="*" element={<NotFound />} />

            </Routes>
        </>
    );
}

function App() {
    return (
        <ErrorBoundary>
            <BrowserRouter>
                <Layout />
            </BrowserRouter>
        </ErrorBoundary>
    );
}

export default App;
