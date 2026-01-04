
import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { User, TimeSheet, Project, Meeting, AppNotification } from '../types';
import { dbService } from '../services/db';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, pin: string) => Promise<User | null>;
  logout: () => void;
  activeClockIn: TimeSheet | null;
  clockIn: () => void;
  clockOut: () => void;
  notifications: AppNotification[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_SESSION_KEY = 'auth-session';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeClockIn, setActiveClockIn] = useState<TimeSheet | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const generateNotifications = useCallback(async () => {
    if (!user) return;
    const projects = await dbService.getData<Project>('projects');
    const meetings = await dbService.getData<Meeting>('meetings');
    const newNotifications: AppNotification[] = [];
    const now = new Date();
    const twoDaysFromNow = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);

    projects.forEach(p => {
        const dueDate = new Date(p.dueDate);
        if (dueDate > now && dueDate <= twoDaysFromNow) {
            newNotifications.push({
                id: `notif-proj-${p.id}`,
                message: `Project "${p.name}" is due soon.`,
                type: 'deadline',
                relatedId: p.id,
                isRead: false,
                createdAt: new Date().toISOString(),
            });
        }
    });
    
    meetings.forEach(m => {
        const meetingDate = new Date(m.date);
        if(meetingDate.toDateString() === now.toDateString()) {
             newNotifications.push({
                id: `notif-meet-${m.id}`,
                message: `You have a meeting "${m.title}" today at ${m.startTime}.`,
                type: 'reminder',
                relatedId: m.id,
                isRead: false,
                createdAt: new Date().toISOString(),
            });
        }
    });
    setNotifications(newNotifications.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }, [user]);

  const refreshActiveClockIn = useCallback(async () => {
    if (user) {
        const allTimesheets = await dbService.getData<TimeSheet>('timesheets');
        const userActive = allTimesheets.find(ts => ts.userId === user.id && !ts.clockOut);
        setActiveClockIn(userActive || null);
    } else {
        setActiveClockIn(null);
    }
  }, [user]);

  useEffect(() => {
    const checkSession = async () => {
        try {
          const storedUser = sessionStorage.getItem(AUTH_SESSION_KEY);
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
        } catch (error) {
          console.error('Could not parse stored user', error);
          sessionStorage.removeItem(AUTH_SESSION_KEY);
        } finally {
          setLoading(false);
        }
    };
    checkSession();
  }, []);

  useEffect(() => {
      refreshActiveClockIn();
      generateNotifications();
  }, [user, refreshActiveClockIn, generateNotifications]);

  const login = useCallback(async (username: string, pin: string): Promise<User | null> => {
    setLoading(true);
    const loggedInUser = await dbService.login(username, pin);
    if (loggedInUser) {
        setUser(loggedInUser);
        sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(loggedInUser));
    }
    setLoading(false);
    return loggedInUser;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setActiveClockIn(null);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
  }, []);

  const clockIn = useCallback(async () => {
    if (!user) return;
    const projects = await dbService.getData<Project>('projects');
    const allTimesheets = await dbService.getData<TimeSheet>('timesheets');
    const newTimeSheet: TimeSheet = {
        id: dbService.generateId('ts'),
        userId: user.id,
        projectId: projects[0]?.id || '',
        clockIn: new Date().toISOString(),
        date: new Date().toISOString().split('T')[0],
        approved: false,
        isLocked: false,
    };
    await dbService.saveData('timesheets', [...allTimesheets, newTimeSheet]);
    await refreshActiveClockIn();
  }, [user, refreshActiveClockIn]);

  const clockOut = useCallback(async () => {
      if (!user || !activeClockIn) return;
      const allTimesheets = await dbService.getData<TimeSheet>('timesheets');
      const updatedEntry = { ...activeClockIn, clockOut: new Date().toISOString() };
      const updatedTimesheets = allTimesheets.map(ts => ts.id === updatedEntry.id ? updatedEntry : ts);
      await dbService.saveData('timesheets', updatedTimesheets);
      await refreshActiveClockIn();
  }, [user, activeClockIn, refreshActiveClockIn]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, activeClockIn, clockIn, clockOut, notifications }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};