
import { User, UserRole, Project, TimeSheet, FinancialRecord, Checklist, Dispatch, AppNotification, ProjectStatus, TransactionType, ProjectPriority, Meeting, ChecklistTemplate, Leave } from '../types';
import { encrypt, decrypt } from '../utils/crypto';

const DB_KEY = 'alpha-digitronix-db-v1-encrypted';

const getDb = async (): Promise<any> => {
    const rawData = localStorage.getItem(DB_KEY);
    if (!rawData) return null;
    try {
        const decryptedData = await decrypt(rawData);
        return JSON.parse(decryptedData);
    } catch (e) {
        console.error("Failed to get/decrypt DB:", e);
        // If decryption fails, it could be corrupted data.
        // Consider a recovery mechanism or clearing the storage.
        localStorage.removeItem(DB_KEY);
        return null;
    }
};

const saveDb = async (db: any) => {
    try {
        const encryptedData = await encrypt(JSON.stringify(db));
        localStorage.setItem(DB_KEY, encryptedData);
    } catch (e) {
        console.error("Failed to encrypt/save DB:", e);
    }
};

const simpleHash = (pin: string): string => `hashed_${pin.split("").reverse().join("")}_${pin.length}`;

export const dbService = {
    initialize: async () => {
        if (!(await getDb())) {
            const adminId = 'user-1';
            const managerId = 'user-2';
            const staffId = 'user-3';
            
            const initialDb = {
                users: [
                    { id: adminId, username: 'admin', pinHash: simpleHash('1234'), role: UserRole.Admin },
                    { id: managerId, username: 'manager', pinHash: simpleHash('1111'), role: UserRole.Manager },
                    { id: staffId, username: 'staff', pinHash: simpleHash('0000'), role: UserRole.Staff },
                ],
                projectCategories: [
                    { id: 'cat-1', name: 'Hardware' },
                    { id: 'cat-2', name: 'Software' },
                    { id: 'cat-3', name: 'Digital' },
                    { id: 'cat-4', name: 'TLM' },
                ],
                projects: [
                  { 
                      id: 'proj-1', name: 'Server Infrastructure', description: 'Deployment of local server racks.', 
                      status: ProjectStatus.InProgress, 
                      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), 
                      tasks: [], 
                      createdAt: new Date().toISOString(),
                      category: 'Hardware',
                      startDate: new Date().toISOString(),
                      priority: ProjectPriority.High,
                      assignedUserIds: [managerId, staffId],
                      budgetedAmount: 15000,
                      billedAmount: 20000,
                      clientName: 'Global Tech Inc.',
                      clientContact: '555-123-4567',
                      college: 'Tech University Campus Project'
                  }
                ],
                timesheets: [],
                financialRecords: [
                    {id: 'fin-1', projectId: 'proj-1', type: TransactionType.Expense, amount: 8500, category: 'Hardware', date: new Date().toISOString().split('T')[0], description: 'Server Racks Purchase'},
                ],
                savings: [],
                checklists: [],
                checklistTemplates: [
                    {id: 'ct-1', name: 'Safety Audit', items: [{text: 'Wear PPE'}, {text: 'Check connections'}]}
                ],
                meetings: [],
                leaves: [],
                dispatches: [],
                notifications: [],
            };
            await saveDb(initialDb);
        }
    },
    login: async (username: string, pin: string): Promise<User | null> => {
        const db = await getDb();
        if (!db) return null;
        const user = db.users.find((u: User) => u.username === username);
        return user && user.pinHash === simpleHash(pin) ? user : null;
    },
    getData: async <T,>(key: string): Promise<T[]> => {
        const db = await getDb();
        return db?.[key] || [];
    },
    saveData: async <T,>(key: string, data: T[]): Promise<void> => {
        const db = (await getDb()) || {};
        db[key] = data;
        await saveDb(db);
    },
    generateId: (prefix: string): string => `${prefix}-${new Date().getTime()}-${Math.random().toString(36).substr(2, 9)}`,
    hashPin: (pin: string): string => simpleHash(pin)
};

dbService.initialize();