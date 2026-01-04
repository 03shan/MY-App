
import React, { useState, useEffect, useMemo } from 'react';
import { dbService } from '../services/db';
import { Project, ProjectStatus, User, ProjectPriority, UserRole, FinancialRecord, TransactionType } from '../types';
import { PlusIcon, DownloadIcon, SortAscIcon, SortDescIcon } from './icons';
import { useAuth } from '../hooks/useAuth';
import { exportToCsv, exportToPdf } from '../utils/export';

const ProjectForm: React.FC<{ project?: Project | null; onSave: (project: Project) => void; onCancel: () => void; users: User[]; categories: {id: string, name: string}[] }> = ({ project, onSave, onCancel, users, categories }) => {
    const [name, setName] = useState(project?.name || '');
    const [description, setDescription] = useState(project?.description || '');
    const [status, setStatus] = useState<ProjectStatus>(project?.status || ProjectStatus.New);
    const [dueDate, setDueDate] = useState(project?.dueDate ? project.dueDate.split('T')[0] : '');
    const [category, setCategory] = useState(project?.category || (categories[0]?.name || ''));
    const [priority, setPriority] = useState<ProjectPriority>(project?.priority || ProjectPriority.Medium);
    const [startDate, setStartDate] = useState(project?.startDate ? project.startDate.split('T')[0] : new Date().toISOString().split('T')[0]);
    const [budgetedAmount, setBudgetedAmount] = useState(project?.budgetedAmount || 0);
    const [billedAmount, setBilledAmount] = useState(project?.billedAmount || 0);
    const [clientName, setClientName] = useState(project?.clientName || '');
    const [clientContact, setClientContact] = useState(project?.clientContact || '');
    const [college, setCollege] = useState(project?.college || '');


    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 overflow-y-auto py-10 px-4">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-2xl border dark:border-gray-700">
                <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Project Configuration</h2>
                <form onSubmit={(e) => {
                    e.preventDefault();
                    onSave({
                        id: project?.id || dbService.generateId('proj'),
                        name, description, status,
                        dueDate: new Date(dueDate).toISOString(),
                        tasks: project?.tasks || [],
                        createdAt: project?.createdAt || new Date().toISOString(),
                        category: category as any, priority,
                        startDate: new Date(startDate).toISOString(),
                        assignedUserIds: project?.assignedUserIds || [],
                        budgetedAmount, billedAmount, clientName, clientContact, college,
                    });
                }} className="space-y-4">
                    <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Project/Order Name" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/>
                    <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Full Requirements/Description" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600 h-24"></textarea>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label className="text-xs text-gray-500 uppercase">Start Date</label><input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/></div>
                        <div><label className="text-xs text-gray-500 uppercase">Due Date</label><input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/></div>
                        <select value={status} onChange={e => setStatus(e.target.value as ProjectStatus)} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600">
                            {Object.values(ProjectStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600">
                            {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                        </select>
                         <select value={priority} onChange={e => setPriority(e.target.value as ProjectPriority)} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600">
                            {Object.values(ProjectPriority).map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>

                     <div className="border-t dark:border-gray-700 pt-4 mt-4">
                        <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-200">Client & Financials</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Client Name" className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/>
                             <input type="text" value={clientContact} onChange={e => setClientContact(e.target.value)} placeholder="Client Contact" className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/>
                            <input type="text" value={college} onChange={e => setCollege(e.target.value)} placeholder="College/Institution" className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600 col-span-1 md:col-span-2"/>
                            <div><label className="text-xs text-gray-500 uppercase">Budgeted Amount ($)</label><input type="number" value={budgetedAmount} onChange={e => setBudgetedAmount(Number(e.target.value))} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/></div>
                            <div><label className="text-xs text-gray-500 uppercase">Billed Amount ($)</label><input type="number" value={billedAmount} onChange={e => setBilledAmount(Number(e.target.value))} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/></div>
                        </div>
                    </div>


                    <div className="flex justify-end space-x-2 pt-6">
                        <button type="button" onClick={onCancel} className="px-6 py-2 bg-gray-200 dark:bg-gray-600 rounded-md hover:bg-gray-300">Cancel</button>
                        <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 shadow-md">Finalize Project</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Projects: React.FC = () => {
    const { user } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [financials, setFinancials] = useState<FinancialRecord[]>([]);
    const [categories, setCategories] = useState<{id: string, name: string}[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);

    const loadData = async () => {
        setProjects(await dbService.getData('projects'));
        setFinancials(await dbService.getData('financialRecords'));
        setCategories(await dbService.getData('projectCategories'));
    };
    
    useEffect(() => { loadData(); }, []);

    const handleSave = async (p: Project) => {
        const currentProjects = await dbService.getData<Project>('projects');
        const updated = currentProjects.find(x => x.id === p.id) ? currentProjects.map(x => x.id === p.id ? p : x) : [...currentProjects, p];
        await dbService.saveData('projects', updated);
        loadData();
        setIsModalOpen(false);
        setSelectedProject(null);
    };

    const getProjectExpenses = (projectId: string) => {
        return financials.filter(f => f.projectId === projectId && f.type === TransactionType.Expense).reduce((sum, r) => sum + r.amount, 0);
    };

    const isAdmin = user?.role === UserRole.Admin;

    return (
        <div className="text-gray-900 dark:text-white">
            <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
                <h1 className="text-3xl font-bold border-l-4 border-indigo-600 pl-4 uppercase tracking-tight">Active Projects</h1>
                <div className="flex gap-2">
                    {isAdmin && (
                        <>
                        <button onClick={() => exportToPdf('alpha_projects.pdf', 'Project Inventory', ["Name", "Category", "Status", "Due Date"], projects.map(p => [p.name, p.category as any, p.status, new Date(p.dueDate).toLocaleDateString()]))} className="p-2 bg-red-600 text-white rounded hover:bg-red-700 shadow flex items-center gap-1"><DownloadIcon /> PDF</button>
                        <button onClick={() => exportToCsv('alpha_projects.csv', projects)} className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 shadow flex items-center gap-1"><DownloadIcon /> CSV</button>
                        </>
                    )}
                    <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-indigo-600 text-white rounded shadow-md hover:bg-indigo-700 flex items-center gap-2 font-bold"><PlusIcon /> Add Log</button>
                </div>
            </div>

            {isModalOpen && <ProjectForm categories={categories} project={selectedProject} users={[]} onSave={handleSave} onCancel={() => { setIsModalOpen(false); setSelectedProject(null); }} />}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {projects.map(p => {
                    const actualCost = getProjectExpenses(p.id);
                    const budget = p.budgetedAmount || 0;
                    const billed = p.billedAmount || 0;
                    const profit = billed - actualCost;
                    return (
                        <div key={p.id} className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-sm border dark:border-gray-700 flex flex-col justify-between hover:shadow-md transition-shadow">
                            <div>
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 bg-indigo-50 dark:bg-gray-700 px-2 py-0.5 rounded">{p.category}</span>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${p.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{p.status}</span>
                                </div>
                                <h3 className="text-lg font-bold truncate mb-1">{p.name}</h3>
                                {p.clientName && <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold mb-2">{p.clientName}</p>}
                                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-gray-500 dark:text-gray-400 border-y dark:border-gray-700 py-2 my-2">
                                    <span>Budget: <strong className="dark:text-white">${budget.toLocaleString()}</strong></span>
                                     <span>Billed: <strong className="dark:text-white">${billed.toLocaleString()}</strong></span>
                                    <span>Expense: <strong className="dark:text-white">${actualCost.toLocaleString()}</strong></span>
                                    <span className={profit >= 0 ? 'text-green-500' : 'text-red-500'}>
                                        Profit: <strong className={profit >= 0 ? 'dark:text-green-400' : 'dark:text-red-400'}>${profit.toLocaleString()}</strong>
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <span className="text-xs text-gray-400 font-medium">Due: {new Date(p.dueDate).toLocaleDateString()}</span>
                                <button onClick={() => { setSelectedProject(p); setIsModalOpen(true); }} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-tighter">Edit Details</button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Projects;