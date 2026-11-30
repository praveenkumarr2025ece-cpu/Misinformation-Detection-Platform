
import React from 'react';

class ErrorBoundary extends React.Component {

    constructor(props) {
        super(props);

        this.state = {
            hasError: false
        };
    }

    static getDerivedStateFromError(error) {
        return {
            hasError: true
        };
    }

    componentDidCatch(error, info) {
        console.error('Error caught by Error Boundary:', error, info);
    }

    render() {

        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground">

                    <h1 className="text-4xl font-bold text-destructive">
                        Something went wrong!
                    </h1>

                    <p className="text-muted-foreground mt-3">
                        An unexpected error occurred.
                    </p>

                    <button
                        onClick={() => window.location.reload()}
                        className="mt-5 px-5 py-3 rounded-lg bg-primary text-primary-foreground"
                    >
                        Reload Page
                    </button>

                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
