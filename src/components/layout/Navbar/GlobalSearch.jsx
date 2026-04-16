import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiCheckCircle, FiFolder, FiX } from 'react-icons/fi';
import taskService from '../../../services/taskService';
import projectService from '../../../services/projectService';
import './GlobalSearch.css';

const GlobalSearch = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState({ tasks: [], projects: [] });
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const searchRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const fetchResults = async () => {
            if (query.length < 2) {
                setResults({ tasks: [], projects: [] });
                return;
            }

            setLoading(true);
            try {
                const [tasksRes, projectsRes] = await Promise.all([
                    taskService.getTasks({ search: query }),
                    projectService.getProjects() // Simplified: filter projects locally for now
                ]);

                const filteredProjects = projectsRes.success
                    ? projectsRes.projects.filter(p => p.name.toLowerCase().includes(query.toLowerCase()))
                    : [];

                setResults({
                    tasks: tasksRes.success ? tasksRes.tasks.slice(0, 5) : [],
                    projects: filteredProjects.slice(0, 5)
                });
                setIsOpen(true);
            } catch (error) {
                console.error('Search error', error);
            } finally {
                setLoading(false);
            }
        };

        const timer = setTimeout(fetchResults, 300);
        return () => clearTimeout(timer);
    }, [query]);

    const handleSelect = (type, id) => {
        setIsOpen(false);
        setQuery('');
        if (type === 'task') {
            navigate('/tasks'); // In a real app, open modal or dedicated page
        } else {
            navigate(`/projects`);
        }
    };

    return (
        <div className="global-search-container" ref={searchRef}>
            <div className="search-input-wrapper">
                <FiSearch className="search-icon" />
                <input
                    type="text"
                    placeholder="Search tasks, projects..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.length >= 2 && setIsOpen(true)}
                />
                {query && <FiX className="clear-icon" onClick={() => setQuery('')} />}
            </div>

            {isOpen && (results.tasks.length > 0 || results.projects.length > 0) && (
                <div className="search-results-dropdown">
                    {results.projects.length > 0 && (
                        <div className="search-section">
                            <h5>Projects</h5>
                            {results.projects.map(p => (
                                <div key={p._id} className="search-result-item" onClick={() => handleSelect('project', p._id)}>
                                    <FiFolder />
                                    <span>{p.name}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {results.tasks.length > 0 && (
                        <div className="search-section">
                            <h5>Tasks</h5>
                            {results.tasks.map(t => (
                                <div key={t._id} className="search-result-item" onClick={() => handleSelect('task', t._id)}>
                                    <FiCheckCircle />
                                    <div className="result-info">
                                        <span className="result-title">{t.title}</span>
                                        <span className="result-meta">{t.project?.name || 'No Project'}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default GlobalSearch;
