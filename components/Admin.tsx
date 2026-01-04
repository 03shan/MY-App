
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { User, ChecklistTemplate, Leave, UserRole } from '../types';
import { PlusIcon, CheckIcon, XIcon, DatabaseIcon, UploadIcon, DownloadIcon } from './icons';

const Modal: React.FC<{ children: React.ReactNode, title: string, onClose: () => void }> = ({ children, title, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg">
            <div className="flex justify-between items-center mb-4 border-b pb-2 dark:border-gray-700">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
                <button onClick={onClose} className="text-gray-500 text-2xl hover:text-gray-800 dark:hover:text-gray-200">&times;</button>
            </div>
            {children}
        </div>
    </div>
);

const UserForm: React.FC<{ user?: User | null, onSave: (user: Partial<User> & { pin?: string }) => void, onCancel: () => void }> = ({ user, onSave, onCancel }) => {
    const [username, setUsername] = useState(user?.username || '');
    const [pin, setPin] = useState('');
    const [role, setRole] = useState(user?.role || UserRole.Staff);

    return (
        <form onSubmit={(e) => { e.preventDefault(); onSave({ id: user?.id, username, pin, role }); }} className="space-y-4">
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/>
            <input type="password" value={pin} onChange={e => setPin(e.target.value)} placeholder={user ? "New PIN (leave blank to keep)" : "PIN"} required={!user} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/>
            <select value={role} onChange={e => setRole(e.target.value as UserRole)} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600">
                {Object.values(UserRole).map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Save</button>
            </div>
        </form>
    );
};

const Admin: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [templates, setTemplates] = useState<ChecklistTemplate[]>([]);
    const [categories, setCategories] = useState<{id: string, name: string}[]>([]);
    const [leaves, setLeaves] = useState<Leave[]>([]);
    const [modal, setModal] = useState<{ type: null | 'user' | 'template' | 'category'; data?: any }>({ type: null });

    const loadData = async () => {
        setUsers(await dbService.getData('users'));
        setTemplates(await dbService.getData('checklistTemplates'));
        setCategories(await dbService.getData('projectCategories'));
        setLeaves(await dbService.getData('leaves'));
    };

    useEffect(() => { loadData(); }, []);
    
    const handleSaveUser = async (userData: Partial<User> & { pin?: string }) => {
        const id = userData.id || dbService.generateId('user');
        const pinHash = userData.pin ? dbService.hashPin(userData.pin) : users.find(u => u.id === id)?.pinHash;
        const { pin, ...userFields } = userData;
        const updatedUser = { ...users.find(u => u.id === id), ...userFields, id, pinHash };
        await dbService.saveData('users', [...users.filter(u => u.id !== id), updatedUser as User]);
        loadData();
        setModal({ type: null });
    };

    const handleSaveCategory = async (name: string, id?: string) => {
        const newId = id || dbService.generateId('cat');
        const updated = [...categories.filter(c => c.id !== newId), { id: newId, name }];
        await dbService.saveData('projectCategories', updated);
        loadData();
        setModal({ type: null });
    };
    
    const handleLeaveAction = async (leaveId: string, status: 'Approved' | 'Rejected') => {
        const updated = leaves.map(x => x.id === leaveId ? {...x, status} : x);
        await dbService.saveData('leaves', updated);
        loadData();
    }

    const DB_KEY = 'alpha-digitronix-db-v1-encrypted';

    const handleBackup = () => {
        const encryptedData = localStorage.getItem(DB_KEY);
        if (!encryptedData) {
            alert("No data found to back up.");
            return;
        }

        const backupObject = {
            backupDate: new Date().toISOString(),
            encryptedData: encryptedData
        };

        const blob = new Blob([JSON.stringify(backupObject, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const dateStr = new Date().toISOString().split('T')[0];
        link.download = `alpha-digitronix-backup-${dateStr}.json`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
    };

    const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const confirmation = window.confirm(
            "WARNING: You are about to restore data from a backup file.\n\n" +
            "This will completely ERASE and OVERWRITE all current data in the application.\n\n" +
            "This action is IRREVERSIBLE.\n\n" +
            "Do you want to proceed?"
        );

        if (confirmation) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const text = e.target?.result as string;
                    const backupObject = JSON.parse(text);
                    if (backupObject && backupObject.encryptedData) {
                        localStorage.setItem(DB_KEY, backupObject.encryptedData);
                        alert("Restore successful! The application will now reload.");
                        window.location.reload();
                    } else {
                        throw new Error("Invalid backup file format.");
                    }
                } catch (error) {
                    console.error("Restore failed:", error);
                    alert("Restore failed. The backup file may be corrupted or in the wrong format.");
                }
            };
            reader.readAsText(file);
        }
        
        event.target.value = '';
    };

    return (
        <div className="pb-10">
            {modal.type === 'user' && <Modal title={modal.data ? "Edit User" : "Add User"} onClose={() => setModal({ type: null })}><UserForm user={modal.data} onSave={handleSaveUser} onCancel={() => setModal({ type: null })} /></Modal>}
            {modal.type === 'category' && (
                <Modal title="Project Category" onClose={() => setModal({ type: null })}>
                    <form onSubmit={(e: any) => { e.preventDefault(); handleSaveCategory(e.target.catName.value, modal.data?.id); }} className="space-y-4">
                        <input name="catName" defaultValue={modal.data?.name || ''} placeholder="Category Name (e.g. Hardware)" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/>
                        <button type="submit" className="w-full py-2 bg-indigo-600 text-white rounded-md">Save Category</button>
                    </form>
                </Modal>
            )}

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Management</h1>
                <div className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded text-xs font-bold mt-2 md:mt-0 uppercase">ALPHA DIGITRONIX SOLUTIONS</div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Users Section */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border dark:border-gray-700">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">User Governance</h2>
                        <button onClick={() => setModal({ type: 'user' })} className="px-3 py-1 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700">Add User</button>
                    </div>
                    <div className="space-y-3">
                        {users.map(u => (
                            <div key={u.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-md border dark:border-gray-600">
                                <div><p className="font-bold dark:text-white">{u.username}</p><p className="text-xs text-gray-500 uppercase">{u.role}</p></div>
                                <button onClick={() => setModal({ type: 'user', data: u })} className="text-indigo-500 text-sm hover:underline">Edit</button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Categories Section */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border dark:border-gray-700">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Dynamic Categories</h2>
                        <button onClick={() => setModal({ type: 'category' })} className="px-3 py-1 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700">Add Category</button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        {categories.map(c => (
                            <div key={c.id} className="flex justify-between items-center p-3 bg-indigo-50 dark:bg-gray-700 rounded-md border border-indigo-100 dark:border-gray-600">
                                <span className="font-medium text-indigo-900 dark:text-indigo-200">{c.name}</span>
                                <button onClick={() => setModal({ type: 'category', data: c })} className="text-xs text-indigo-600 dark:text-indigo-400">Edit</button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Leave Requests Section */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mt-8 border dark:border-gray-700">
                <h2 className="text-xl font-semibold mb-6 text-gray-800 dark:text-gray-200">Pending Leave Approvals</h2>
                {leaves.filter(l => l.status === 'Pending').length === 0 ? (
                    <p className="text-gray-500 text-sm italic">No pending requests.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th className="px-4 py-2">Employee</th>
                                    <th className="px-4 py-2">Dates</th>
                                    <th className="px-4 py-2">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leaves.filter(l => l.status === 'Pending').map(l => (
                                    <tr key={l.id} className="border-b dark:border-gray-700">
                                        <td className="px-4 py-3">{users.find(u=>u.id === l.userId)?.username}</td>
                                        <td className="px-4 py-3 text-xs">{l.startDate} to {l.endDate}</td>
                                        <td className="px-4 py-3 flex gap-2">
                                            <button onClick={() => handleLeaveAction(l.id, 'Approved')} className="p-1 bg-green-100 text-green-600 rounded-full hover:bg-green-200"><CheckIcon /></button>
                                            <button onClick={() => handleLeaveAction(l.id, 'Rejected')} className="p-1 bg-red-100 text-red-600 rounded-full hover:bg-red-200"><XIcon /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
             {/* Data Management Section */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mt-8 border dark:border-gray-700">
                <h2 className="text-xl font-semibold mb-6 text-gray-800 dark:text-gray-200 flex items-center gap-3">
                    <DatabaseIcon /> Data Management &amp; Backup
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Backup Section */}
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md border dark:border-gray-600">
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white">Create Backup</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 mb-4">Download a secure, encrypted file of all application data. Store this file in a safe place like Google Drive.</p>
                        <button onClick={handleBackup} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-semibold">
                            <DownloadIcon /> Download Backup File
                        </button>
                    </div>

                    {/* Restore Section */}
                    <div className="bg-red-50 dark:bg-gray-900 border-red-500 border-2 p-4 rounded-md">
                        <h3 className="font-bold text-lg text-red-700 dark:text-red-400">Restore from Backup</h3>
                        <p className="text-xs text-red-600 dark:text-red-300 mt-1 mb-4">
                            <span className="font-extrabold">WARNING:</span> Restoring from a file will completely overwrite all current data. This action cannot be undone.
                        </p>
                        <input 
                            type="file" 
                            id="restore-file" 
                            accept=".json"
                            onChange={handleRestore}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-100 file:text-red-700 hover:file:bg-red-200"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Admin;
