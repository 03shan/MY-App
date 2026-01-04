
import React, { ReactNode, useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { DashboardIcon, ProjectsIcon, TimeIcon, FinanceIcon, ChecklistIcon, LogoutIcon, CalendarIcon, DispatchIcon, SettingsIcon, BellIcon, SunIcon, MoonIcon, MenuIcon, SavingsIcon } from './icons';
import { UserRole } from '../types';

interface LayoutProps {
  children: ReactNode;
  activeView: string;
  setActiveView: (view: string) => void;
}

const Sidebar: React.FC<{ activeView: string; setActiveView: (view: string) => void; isSidebarOpen: boolean; setSidebarOpen: (isOpen: boolean) }> = ({ activeView, setActiveView, isSidebarOpen, setSidebarOpen }) => {
    const { user, logout } = useAuth();
    const navItems = [
        { id: 'dashboard', icon: <DashboardIcon />, label: 'Dashboard' },
        { id: 'projects', icon: <ProjectsIcon />, label: 'Projects' },
        { id: 'timesheets', icon: <TimeIcon />, label: 'Time Sheets' },
        { id: 'schedule', icon: <CalendarIcon />, label: 'Schedule' },
        { id: 'dispatch', icon: <DispatchIcon />, label: 'Dispatch' },
        { id: 'finance', icon: <FinanceIcon />, label: 'Finance' },
        { id: 'checklists', icon: <ChecklistIcon />, label: 'Checklists' },
    ];
     if (user?.role === UserRole.Admin) {
        navItems.push({ id: 'savings', icon: <SavingsIcon />, label: 'Savings' });
        navItems.push({ id: 'admin', icon: <SettingsIcon />, label: 'Admin' });
    }

    const baseItemClass = "flex items-center px-4 py-3 text-gray-300 hover:bg-gray-700 hover:text-white rounded-lg transition-colors duration-200";

    return (
        <>
            <div className={`fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden ${isSidebarOpen ? 'block' : 'hidden'}`} onClick={() => setSidebarOpen(false)}></div>

            <aside className={`bg-gray-800 text-white transition-transform duration-300 ease-in-out w-64 h-screen fixed top-0 left-0 flex flex-col z-30 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:w-20 lg:w-64`}>
                <div className="flex flex-col items-center justify-center h-24 border-b border-gray-700 px-2 overflow-hidden">
                    <span className="font-bold text-lg text-indigo-400 text-center uppercase md:hidden lg:block">Alpha Digitronix</span>
                    <span className="font-bold text-xs text-indigo-300 text-center uppercase md:hidden lg:block opacity-75">Solutions</span>
                    <span className="font-bold text-2xl text-indigo-400 hidden md:inline lg:hidden">AD</span>
                </div>
                <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
                    {navItems.map(item => (
                        <button key={item.id} onClick={() => { setActiveView(item.id); setSidebarOpen(false); }} className={`${baseItemClass} w-full ${activeView === item.id ? 'bg-gray-700 text-white' : ''}`}>
                            {item.icon}
                            <span className="ml-4 md:hidden lg:inline">{item.label}</span>
                        </button>
                    ))}
                </nav>
                <div className="px-4 py-4 border-t border-gray-700">
                    <button onClick={logout} className={`${baseItemClass} w-full`}>
                        <LogoutIcon />
                        <span className="ml-4 md:hidden lg:inline">Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

const Header: React.FC<{ user: any; toggleSidebar: () => void; theme: string; toggleTheme: () => void; }> = ({ user, toggleSidebar, theme, toggleTheme }) => {
    const { activeClockIn, notifications } = useAuth();
    const [showNotifications, setShowNotifications] = useState(false);
    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <header className="bg-white dark:bg-gray-800 shadow-sm p-4 flex justify-between items-center sticky top-0 z-10">
             <button onClick={toggleSidebar} className="text-gray-600 dark:text-gray-300 focus:outline-none md:hidden">
                <MenuIcon />
            </button>
            <div className="flex-grow md:hidden px-4">
                <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400 truncate">ALPHA DIGITRONIX</span>
            </div>
            <div className="hidden md:flex flex-grow"></div>
            <div className="flex items-center">
                {activeClockIn && (
                    <div className="inline-flex items-center bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-medium px-2.5 py-0.5 rounded-full mr-2">
                        <span className="w-2 h-2 mr-1.5 bg-green-500 rounded-full animate-pulse"></span>
                        Active Shift
                    </div>
                )}
                 <div className="relative">
                    <button onClick={() => setShowNotifications(!showNotifications)} className="text-gray-600 dark:text-gray-300 focus:outline-none mx-4 relative">
                        <BellIcon />
                        {unreadCount > 0 && <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-800"></span>}
                    </button>
                    {showNotifications && (
                        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-700 rounded-lg shadow-xl overflow-hidden z-20 border dark:border-gray-600">
                           <div className="p-4 font-bold text-gray-800 dark:text-white border-b dark:border-gray-600 bg-gray-50 dark:bg-gray-800">Notifications</div>
                           <div className="max-h-64 overflow-y-auto">
                           {notifications.map(n => (
                               <div key={n.id} className={`p-3 text-sm border-b dark:border-gray-600 ${!n.isRead ? 'bg-indigo-50 dark:bg-gray-600' : ''}`}>
                                   {n.message}
                                   <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
                               </div>
                           ))}
                           {notifications.length === 0 && <div className="p-4 text-sm text-gray-500 text-center">No new notifications.</div>}
                           </div>
                        </div>
                    )}
                </div>
                 <button onClick={toggleTheme} className="text-gray-600 dark:text-gray-300 focus:outline-none">
                    {theme === 'light' ? <MoonIcon /> : <SunIcon />}
                </button>
                <div className="text-right ml-4">
                    <p className="font-semibold text-gray-800 dark:text-white text-sm">{user.username}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-tighter">{user.role}</p>
                </div>
            </div>
        </header>
    );
};

const Layout: React.FC<LayoutProps> = ({ children, activeView, setActiveView }) => {
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [theme, setTheme] = useState(() => localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [theme]);

    return (
        <div className="flex bg-gray-100 dark:bg-gray-900 min-h-screen">
            <Sidebar activeView={activeView} setActiveView={setActiveView} isSidebarOpen={isSidebarOpen} setSidebarOpen={setSidebarOpen} />
            <div className="flex-1 flex flex-col transition-all duration-300 ease-in-out md:ml-20 lg:ml-64">
                <Header user={useAuth().user} toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} theme={theme} toggleTheme={() => setTheme(t => t === 'light' ? 'dark' : 'light')} />
                <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;