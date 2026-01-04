import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Presence from './pages/Presence';
import Rooms from './pages/Rooms';
import Alerts from './pages/Alerts';
import Chat from './pages/Chat';
import Groups from './pages/Groups';
import Logs from './pages/Logs';
import Geofencing from './pages/Geofencing';

// Layout wrapper for pages
const AppLayout = ({ children }) => {
    return (
        <div className="app-container">
            <Sidebar />
            <main className="main-content">
                {children}
            </main>
        </div>
    );
};

// Main App component
function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={
                        <AppLayout>
                            <Dashboard />
                        </AppLayout>
                    }
                />
                <Route
                    path="/users"
                    element={
                        <AppLayout>
                            <Users />
                        </AppLayout>
                    }
                />
                <Route
                    path="/presence"
                    element={
                        <AppLayout>
                            <Presence />
                        </AppLayout>
                    }
                />
                <Route
                    path="/rooms"
                    element={
                        <AppLayout>
                            <Rooms />
                        </AppLayout>
                    }
                />
                <Route
                    path="/alerts"
                    element={
                        <AppLayout>
                            <Alerts />
                        </AppLayout>
                    }
                />
                <Route
                    path="/chat"
                    element={
                        <AppLayout>
                            <Chat />
                        </AppLayout>
                    }
                />
                <Route
                    path="/groups"
                    element={
                        <AppLayout>
                            <Groups />
                        </AppLayout>
                    }
                />
                <Route
                    path="/logs"
                    element={
                        <AppLayout>
                            <Logs />
                        </AppLayout>
                    }
                />
                <Route
                    path="/geofencing"
                    element={
                        <AppLayout>
                            <Geofencing />
                        </AppLayout>
                    }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
