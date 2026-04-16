import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Task from './models/Task.js';
import Project from './models/Project.js';
import Workspace from './models/Workspace.js';
import Notification from './models/Notification.js';

dotenv.config();

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB for seeding...');

        // 1. Clear existing data
        console.log('Clearing existing data...');
        await Promise.all([
            User.deleteMany({}),
            Task.deleteMany({}),
            Project.deleteMany({}),
            Workspace.deleteMany({}),
            Notification.deleteMany({})
        ]);

        // 2. Create Manager (Ali)
        console.log('Creating users...');
        const managerAli = await User.create({
            fullName: 'Ali Manager',
            email: 'ali@example.com',
            password: 'password123', // Will be hashed by pre-save hook
            role: 'manager',
            isVerified: true
        });

        const userJohn = await User.create({
            fullName: 'John Doe',
            email: 'john@example.com',
            password: 'password123',
            role: 'user',
            isVerified: true
        });

        const userJane = await User.create({
            fullName: 'Jane Smith',
            email: 'jane@example.com',
            password: 'password123',
            role: 'user',
            isVerified: true
        });

        // 3. Create Workspace
        console.log('Creating workspace...');
        const workspace = await Workspace.create({
            name: 'Main Workspace',
            description: 'The primary workspace for the whole team.',
            owner: managerAli._id,
            members: [
                { user: managerAli._id, role: 'owner' },
                { user: userJohn._id, role: 'member' },
                { user: userJane._id, role: 'member' }
            ]
        });

        // Add workspace to users
        managerAli.workspaces.push(workspace._id);
        userJohn.workspaces.push(workspace._id);
        userJane.workspaces.push(workspace._id);
        await Promise.all([managerAli.save(), userJohn.save(), userJane.save()]);

        // 4. Create Projects
        console.log('Creating projects...');
        const projectA = await Project.create({
            name: 'Website Redesign',
            description: 'Major overhaul of our landing page and dashboard.',
            color: '#7c3aed',
            workspace: workspace._id,
            createdBy: managerAli._id,
            members: [
                { user: managerAli._id, role: 'admin' },
                { user: userJohn._id, role: 'member' }
            ]
        });

        const projectB = await Project.create({
            name: 'Mobile App',
            description: 'Developing the iOS and Android applications.',
            color: '#22c55e',
            workspace: workspace._id,
            createdBy: managerAli._id,
            members: [
                { user: managerAli._id, role: 'admin' },
                { user: userJane._id, role: 'member' }
            ]
        });

        // 5. Create Tasks
        console.log('Creating tasks...');
        const tasks = [
            {
                title: 'Design Hero Section',
                description: 'Create a stunning hero section for the landing page.',
                status: 'done',
                priority: 'high',
                dueDate: new Date(Date.now() + 86400000 * 2), // 2 days from now
                assignee: userJohn._id,
                project: projectA._id,
                workspace: workspace._id,
                createdBy: managerAli._id
            },
            {
                title: 'Fix Navigation Bug',
                description: 'The mobile menu is not closing on click.',
                status: 'in-progress',
                priority: 'urgent',
                dueDate: new Date(Date.now() + 86400000), // 1 day from now
                assignee: userJohn._id,
                project: projectA._id,
                workspace: workspace._id,
                createdBy: managerAli._id
            },
            {
                title: 'Develop API Endpoints',
                description: 'Implement auth and task routes.',
                status: 'todo',
                priority: 'medium',
                dueDate: new Date(Date.now() + 86400000 * 5), // 5 days from now
                assignee: userJane._id,
                project: projectB._id,
                workspace: workspace._id,
                createdBy: managerAli._id
            },
            {
                title: 'Initial UX Research',
                description: 'Survey existing users for feedback.',
                status: 'done',
                priority: 'low',
                dueDate: new Date(Date.now() - 86400000 * 3), // 3 days ago
                assignee: userJane._id,
                project: projectB._id,
                workspace: workspace._id,
                createdBy: managerAli._id
            },
            {
                title: 'Prepare Launch Assets',
                description: 'Graphic assets for social media.',
                status: 'todo',
                priority: 'high',
                dueDate: new Date(Date.now() + 86400000 * 10),
                assignee: managerAli._id,
                project: projectA._id,
                workspace: workspace._id,
                createdBy: managerAli._id
            }
        ];

        await Task.insertMany(tasks);

        console.log('Database seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
