
const getUserRole = () => {
    try {
        const token = localStorage.getItem('token');

        if (token) {
            const payload = token.split('.')[1];

            if (payload) {
                const decoded = JSON.parse(
                    atob(
                        payload
                            .replace(/-/g, '+')
                            .replace(/_/g, '/')
                    )
                );

                const role =
                    decoded.role ||
                    decoded.user?.role ||
                    decoded.account?.role;

                if (role) {
                    return role.toLowerCase();
                }
            }
        }

        // Fallback to locally stored user information
        const storedUser =
            localStorage.getItem('user') ||
            localStorage.getItem('registeredUser');

        if (storedUser) {
            const user = JSON.parse(storedUser);
            return (user.role || user.user?.role || '').toLowerCase();
        }

        return '';
    } catch (error) {
        console.error('Unable to identify user role:', error);
        return '';
    }
};

export default getUserRole;
