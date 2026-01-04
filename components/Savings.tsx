
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { SavingsRecord, SavingsCategory } from '../types';
import { PlusIcon, DownloadIcon, EditIcon } from './icons';
import { exportToCsv, exportToPdf } from '../utils/export';

const SavingsForm: React.FC<{ record?: SavingsRecord | null; onSave: (record: Partial<SavingsRecord>) => void; onCancel: () => void; }> = ({ record, onSave, onCancel }) => {
    const [amount, setAmount] = useState(record?.amount || 0);
    const [category, setCategory] = useState<SavingsCategory>(record?.category || SavingsCategory.GrowthReserve);
    const [description, setDescription] = useState(record?.description || '');
    const [date, setDate] = useState(record?.date ? record.date.split('T')[0] : new Date().toISOString().split('T')[0]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ id: record?.id, amount, category, description, date });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg border dark:border-gray-700">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">{record ? 'Edit' : 'Log'} Savings Entry</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="number" step="0.01" value={amount} onChange={e => setAmount(Number(e.target.value))} placeholder="Amount" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/>
                    <select value={category} onChange={e => setCategory(e.target.value as SavingsCategory)} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600">
                        {Object.values(SavingsCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                    <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Description/Note" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/>
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded border dark:border-gray-600"/>
                    <div className="flex justify-end space-x-2 pt-4">
                        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Save Entry</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Savings: React.FC = () => {
    const [records, setRecords] = useState<SavingsRecord[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<SavingsRecord | null>(null);

    const loadData = async () => setRecords(await dbService.getData('savings'));

    useEffect(() => { loadData() }, []);

    const handleSave = async (recordData: Partial<SavingsRecord>) => {
        const currentRecords = await dbService.getData<SavingsRecord>('savings');
        let updatedRecords;

        if (recordData.id) { // Editing existing record
            updatedRecords = currentRecords.map(r => r.id === recordData.id ? {...r, ...recordData} as SavingsRecord : r);
        } else { // Creating new
            const newRecord = { ...recordData, id: dbService.generateId('sav') } as SavingsRecord;
            updatedRecords = [...currentRecords, newRecord];
        }

        await dbService.saveData('savings', updatedRecords);
        loadData();
        setIsModalOpen(false);
        setSelectedRecord(null);
    };

    const openModal = (record: SavingsRecord | null = null) => {
        setSelectedRecord(record);
        setIsModalOpen(true);
    };

    const totalSavings = records.reduce((sum, r) => sum + r.amount, 0);
    
    const handlePdfExport = () => {
        const headers = ["Date", "Category", "Description", "Amount"];
        const data = records.map(r => [r.date, r.category, r.description, `$${r.amount.toLocaleString()}`]);
        exportToPdf('alpha_savings_report.pdf', 'Company Savings Report', headers, data);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Savings Ledger</h1>
                <div className="flex gap-2">
                    <button onClick={handlePdfExport} className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"><DownloadIcon /> PDF</button>
                    <button onClick={() => exportToCsv('alpha_savings.csv', records)} className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"><DownloadIcon /> CSV</button>
                    <button onClick={() => openModal()} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"><PlusIcon /> New Entry</button>
                </div>
            </div>

            {isModalOpen && <SavingsForm record={selectedRecord} onSave={handleSave} onCancel={() => {setIsModalOpen(false); setSelectedRecord(null);}} />}

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6 border dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Total Company Savings</h3>
                <p className="text-4xl font-bold mt-2 text-green-500">${totalSavings.toLocaleString()}</p>
            </div>

             <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border dark:border-gray-700">
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                         <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Date</th>
                                <th scope="col" className="px-6 py-3">Category</th>
                                <th scope="col" className="px-6 py-3">Description</th>
                                <th scope="col" className="px-6 py-3 text-right">Amount</th>
                                <th scope="col" className="px-6 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {records.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(record => (
                                <tr key={record.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="px-6 py-4">{new Date(record.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4"><span className="text-xs font-bold uppercase text-indigo-700 dark:text-indigo-300">{record.category}</span></td>
                                    <td className="px-6 py-4">{record.description}</td>
                                    <td className="px-6 py-4 font-bold text-right text-green-600 dark:text-green-400">${record.amount.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-center">
                                        <button onClick={() => openModal(record)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800"><EditIcon /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Savings;