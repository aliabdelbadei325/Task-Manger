import { useState, useEffect } from 'react';
import { FiChevronLeft, FiChevronRight, FiPlus, FiFilter, FiCalendar } from 'react-icons/fi';
import Sidebar from '../../components/layout/Sidebar/Sidebar';
import Navbar from '../../components/layout/Navbar/Navbar';
import Button from '../../components/common/Button';
import CreateTaskModal from '../../features/tasks/CreateTaskModal';
import TaskDetailModal from '../../features/tasks/TaskDetailModal';
import { useAuth } from '../../context/AuthContext';
import taskService from '../../services/taskService';
import workspaceService from '../../services/workspaceService';
import toast from 'react-hot-toast';
import './Calendar.css';

const CalendarPage = () => {
    const { activeWorkspace, user } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [selectedDate, setSelectedDate] = useState('');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [tasksMap, setTasksMap] = useState({});
    const [loading, setLoading] = useState(true);

    const months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const fetchCalendarTasks = async () => {
        if (!activeWorkspace?._id) return;
        setLoading(true);
        try {
            const response = await taskService.getTasks({ workspaceId: activeWorkspace._id });
            if (response.success) {
                const map = {};
                response.tasks.forEach(task => {
                    if (task.dueDate) {
                        const dateKey = new Date(task.dueDate).toISOString().split('T')[0];
                        if (!map[dateKey]) map[dateKey] = [];
                        map[dateKey].push(task);
                    }
                });
                setTasksMap(map);
            }
        } catch (error) {
            console.error('Error fetching calendar tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCalendarTasks();
    }, [activeWorkspace?._id]);

    const changeMonth = (offset) => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(prev.getMonth() + offset);
            return newDate;
        });
    };

    const handleDayClick = (dateStr) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const clickedDate = new Date(dateStr);

        if (clickedDate < today) {
            toast.error('Cannot create tasks for past dates');
            return;
        }

        if (user?.role !== 'manager') {
            toast.error('Only managers can create tasks from the calendar');
            return;
        }

        setSelectedDate(dateStr);
        setTaskModalOpen(true);
    };

    const handleTaskClick = (e, task) => {
        e.stopPropagation();
        setSelectedTask(task);
        setDetailModalOpen(true);
    };

    const getPriorityClass = (priority) => {
        switch (priority) {
            case 'urgent': return 'task-urgent';
            case 'high': return 'task-high';
            case 'medium': return 'task-medium';
            default: return 'task-low';
        }
    };

    const renderHeader = () => (
        <div className="calendar-header-controls">
            <div className="calendar-nav">
                <Button variant="ghost" size="sm" icon={<FiChevronLeft />} onClick={() => changeMonth(-1)} />
                <h2 className="calendar-current-month">{months[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
                <Button variant="ghost" size="sm" icon={<FiChevronRight />} onClick={() => changeMonth(1)} />
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
                <Button variant="ghost" size="sm" icon={<FiFilter />}>Filter</Button>
                <Button variant="primary" size="sm" icon={<FiPlus />} onClick={() => { setSelectedDate(''); setTaskModalOpen(true); }}>Add Task</Button>
            </div>
        </div>
    );

    const renderDays = () => {
        const days = [];
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        const firstDayOfMonth = new Date(year, month, 1);
        const startDay = firstDayOfMonth.getDay();

        for (let i = 0 - startDay; i < 42 - startDay; i++) {
            const date = new Date(year, month, i + 1);
            const dateStr = date.toISOString().split('T')[0];
            const dayTasks = tasksMap[dateStr] || [];
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const isToday = today.toDateString() === date.toDateString();
            const isPast = date < today;
            const isOtherMonth = date.getMonth() !== month;

            days.push(
                <div
                    key={i}
                    className={`calendar-day ${isOtherMonth ? 'other-month' : ''} ${isToday ? 'is-today' : ''} ${isPast ? 'is-past' : ''}`}
                    onClick={() => handleDayClick(dateStr)}
                >
                    <div className="calendar-day-header">
                        <span className="day-number">{date.getDate()}</span>
                        {dayTasks.length > 0 && <span className="task-indicator" />}
                    </div>
                    <div className="calendar-tasks-list">
                        {dayTasks.slice(0, 3).map((task) => (
                            <div
                                key={task._id}
                                className={`calendar-task-item ${getPriorityClass(task.priority)} status-${task.status}`}
                                onClick={(e) => handleTaskClick(e, task)}
                            >
                                <span className={`status-dot dot-${task.status}`} />
                                <span className="task-title-text">{task.title}</span>
                            </div>
                        ))}
                        {dayTasks.length > 3 && (
                            <div className="more-tasks">+{dayTasks.length - 3} more</div>
                        )}
                    </div>
                </div>
            );
        }
        return days;
    };

    return (
        <div className="dashboard">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="dashboard-main">
                <Navbar
                    title="Calendar"
                    onMenuClick={() => setSidebarOpen(true)}
                    onAddTask={() => { setSelectedDate(''); setTaskModalOpen(true); }}
                />

                <div className="calendar-container">
                    {renderHeader()}

                    {!activeWorkspace ? (
                        <div className="empty-state" style={{ textAlign: 'center', padding: '100px 0' }}>
                            <FiCalendar size={48} color="var(--text-muted)" style={{ marginBottom: '20px' }} />
                            <h3>Select a workspace to view tasks</h3>
                        </div>
                    ) : (
                        <div className="calendar-grid">
                            {weekDays.map(day => (
                                <div key={day} className="calendar-weekday">{day}</div>
                            ))}
                            {renderDays()}
                        </div>
                    )}
                </div>
            </main>

            <CreateTaskModal
                isOpen={taskModalOpen}
                onClose={() => setTaskModalOpen(false)}
                onTaskCreated={fetchCalendarTasks}
                initialDate={selectedDate}
            />

            <TaskDetailModal
                isOpen={detailModalOpen}
                onClose={() => setDetailModalOpen(false)}
                task={selectedTask}
                onTaskUpdated={fetchCalendarTasks}
            />
        </div>
    );
};

export default CalendarPage;
