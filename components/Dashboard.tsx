
import React, { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { dbService } from '../services/db';
import { Project, FinancialRecord, TimeSheet, ProjectStatus, Meeting, UserRole, Leave, SavingsRecord, SavingsCategory } from '../types';
import { useAuth } from '../hooks/useAuth';
import { PlusIcon, FinanceIcon, ProjectsIcon } from './icons';

const QuickActionButton: React.FC<{onClick: () => void, icon: React.ReactNode, label: string}> = ({onClick, icon, label}) => (
    <button onClick={onClick} className="flex flex-col items-center justify-center gap-2 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-all border dark:border-gray-700 text-indigo-600 dark:text-indigo-400">
        {icon}
        <span className="text-xs font-bold">{label}</span>
    </button>
)

const Dashboard: React.FC<{ setActiveView: (view: string) => void }> = ({ setActiveView }) => {
    const { user } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [financials, setFinancials] = useState<FinancialRecord[]>([]);
    const [timesheets, setTimesheets] = useState<TimeSheet[]>([]);
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [leaves, setLeaves] = useState<Leave[]>([]);
    const [savings, setSavings] = useState<SavingsRecord[]>([]);

    useEffect(() => {
        const loadData = async () => {
            setProjects(await dbService.getData('projects'));
            setFinancials(await dbService.getData('financialRecords'));
            setTimesheets(await dbService.getData('timesheets'));
            setMeetings(await dbService.getData('meetings'));
            setLeaves(await dbService.getData('leaves'));
            setSavings(await dbService.getData('savings'));
        };
        loadData();
    }, []);

    const savingsByCategory = useMemo(() => {
        return Object.values(SavingsCategory).map(cat => ({
            name: cat,
            value: savings.filter(s => s.category === cat).reduce((sum, r) => sum + r.amount, 0)
        })).filter(item => item.value > 0);
    }, [savings]);

    const financialTrendData = useMemo(() => {
        const last30Days = Array.from({ length: 30 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return d.toISOString().split('T')[0]; }).reverse();
        return last30Days.map(date => ({
            date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            income: financials.filter(f => f.date === date && f.type === 'Income').reduce((sum, r) => sum + r.amount, 0),
            expense: financials.filter(f => f.date === date && f.type === 'Expense').reduce((sum, r) => sum + r.amount, 0),
        }));
    }, [financials]);

    const totalIncome = financials.filter(f => f.type === 'Income').reduce((sum, f) => sum + f.amount, 0);
    const totalExpense = financials.filter(f => f.type === 'Expense').reduce((sum, f) => sum + f.amount, 0);
    const pendingLeaveApprovals = leaves.filter(l => l.status === 'Pending').length;
    const onLeaveToday = leaves.filter(l => l.status === 'Approved' && new Date(l.startDate) <= new Date() && new Date(l.endDate) >= new Date()).length;

    return (
        <div className="text-gray-900 dark:text-white">
            <h1 className="text-3xl font-bold mb-6">Executive Dashboard</h1>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <QuickActionButton onClick={() => setActiveView('projects')} icon={<ProjectsIcon />} label="New Project" />
                <QuickActionButton onClick={() => setActiveView('finance')} icon={<FinanceIcon />} label="Add Expense" />
                <QuickActionButton onClick={() => setActiveView('timesheets')} icon={<PlusIcon />} label="Manual Time" />
                <QuickActionButton onClick={() => setActiveView('schedule')} icon={<PlusIcon />} label="New Meeting" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">Net Profit</h3>
                    <p className={`text-3xl font-bold mt-2 ${(totalIncome - totalExpense) >= 0 ? 'text-blue-500' : 'text-orange-500'}`}>${(totalIncome-totalExpense).toLocaleString()}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">Active Projects</h3>
                    <p className="text-3xl font-bold mt-2">{projects.filter(p => p.status === 'In Progress').length}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">Pending Leave</h3>
                    <p className="text-3xl font-bold mt-2">{pendingLeaveApprovals}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">Staff on Leave</h3>
                    <p className="text-3xl font-bold mt-2">{onLeaveToday}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md lg:col-span-2">
                    <h3 className="text-xl font-semibold mb-4">30-Day Financials</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={financialTrendData}>
                            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/>
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip contentStyle={{ backgroundColor: '#334155', border: 'none' }}/>
                            <Legend />
                            <Line type="monotone" dataKey="income" name="Income" stroke="#22c55e" strokeWidth={2} />
                            <Line type="monotone" dataKey="expense" name="Expense" stroke="#ef4444" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-semibold mb-4">Savings Overview</h3>
                     <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={savingsByCategory} innerRadius={60} outerRadius={80} fill="#8884d8" paddingAngle={5} dataKey="value" nameKey="name" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}>
                                {savingsByCategory.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={['#0088FE', '#00C49F', '#FFBB28', '#FF8042'][index % 4]} />
                                ))}
                            </Pie>
                             <Tooltip contentStyle={{ backgroundColor: '#334155', border: 'none' }}/>
                             <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;