import { useState } from 'react';
import Sidebar from '../../components/layout/Sidebar/Sidebar';
import Navbar from '../../components/layout/Navbar/Navbar';
import CreateTaskModal from '../../features/tasks/CreateTaskModal';
import { useAuth } from '../../context/AuthContext';
import ManagerDashboard from './ManagerDashboard';
import UserDashboard from './UserDashboard';
import './Dashboard.css';

const Dashboard = () => {
    const { user } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);

    // Determine if the user is a manager or admin
    const isManager = user?.role === 'manager' || user?.role === 'admin';

    // Function to refresh dashboards if needed
    const handleTaskCreated = () => {
        // In a real app, you might use a callback or a shared state/context 
        // to tell child components to re-fetch data.
        // For now, we'll just reload the page or let the user navigate.
        window.location.reload();
    };

    return (
        <div className="dashboard">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="dashboard-main">
                <Navbar
                    title={isManager ? "Manager Dashboard" : "User Workspace"}
                    onMenuClick={() => setSidebarOpen(true)}
                    onAddTask={isManager ? () => setTaskModalOpen(true) : null}
                />

                {isManager ? (
                    <ManagerDashboard />
                ) : (
                    <UserDashboard />
                )}
            </main>

            <CreateTaskModal
                isOpen={taskModalOpen}
                onClose={() => setTaskModalOpen(false)}
                onTaskCreated={handleTaskCreated}
            />
        </div>
    );
};

export default Dashboard;
