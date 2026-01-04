
export enum UserRole {
  Admin = 'Admin',
  Manager = 'Manager',
  Staff = 'Staff',
}

export interface User {
  id: string;
  username: string;
  pinHash: string;
  role: UserRole;
}

export enum ProjectStatus {
  New = 'New',
  InProgress = 'In Progress',
  OnHold = 'On Hold',
  Completed = 'Completed',
}

export enum ProjectCategory {
    Client = 'Client',
    Internal = 'Internal',
    Maintenance = 'Maintenance',
    Support = 'Support',
    Hardware = 'Hardware',
    Software = 'Software',
    Digital = 'Digital',
    TLM = 'Tools, Logistics, & Materials',
}

export enum ProjectPriority {
    Low = 'Low',
    Medium = 'Medium',
    High = 'High',
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  assignedTo?: string; // userId
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate: string;
  tasks: Task[];
  createdAt: string;
  category: ProjectCategory;
  startDate: string;
  priority: ProjectPriority;
  assignedUserIds: string[];
  budgetedAmount?: number;
  billedAmount?: number;
  clientName?: string;
  clientContact?: string;
  college?: string;
}

export interface TimeSheet {
  id: string;
  userId: string;
  projectId: string;
  clockIn: string;
  clockOut?: string;
  manualHours?: number;
  date: string;
  approved: boolean;
  isLocked: boolean; // New field
}

export interface Dispatch {
  id: string;
  projectId: string;
  details: string;
  dispatchedAt: string;
  status: 'Pending' | 'Shipped' | 'Delivered';
}

export enum TransactionType {
  Income = 'Income',
  Expense = 'Expense',
}

export interface FinancialRecord {
  id: string;
  projectId?: string;
  type: TransactionType;
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Checklist {
  id: string;
  name: string;
  items: ChecklistItem[];
  date: string;
  projectId?: string; // Link to project
}

export interface ChecklistTemplate {
    id: string;
    name: string;
    items: { text: string }[]; // Just the text for templates
}

export interface Meeting {
    id: string;
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    participantIds: string[];
    projectId?: string;
    notes: string;
}

export interface Leave {
    id: string;
    userId: string;
    startDate: string;
    endDate: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
}

export interface AppNotification {
  id: string;
  message: string;
  type: 'deadline' | 'reminder' | 'approval';
  relatedId: string; 
  isRead: boolean;
  createdAt: string;
}

export enum SavingsCategory {
    EmergencyFund = 'Emergency Fund',
    EquipmentFund = 'Equipment Fund',
    TaxSavings = 'Tax Savings',
    GrowthReserve = 'Growth Reserve',
}

export interface SavingsRecord {
    id: string;
    amount: number;
    category: SavingsCategory;
    date: string;
    description: string;
}