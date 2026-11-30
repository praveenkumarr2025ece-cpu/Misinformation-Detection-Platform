
import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';

function NotFound() {

    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6">

            <h1 className="text-8xl font-bold text-primary">
                404
            </h1>

            <h2 className="text-2xl font-semibold mt-4">
                Page Not Found
            </h2>

            <p className="text-muted-foreground mt-2 text-center">
                Something went wrong. The page you are looking for doesn't exist.
            </p>

            <button
                onClick={() => navigate('/home')}
                className="flex items-center gap-2 mt-6 px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition"
            >
                <Home size={18} />
                Back to Dashboard
            </button>

        </div>
    );
}

export default NotFound;
