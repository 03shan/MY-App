
import React, { useState, useEffect, useMemo } from 'react';
import { dbService } from '../services/db';
import { Meeting, Project, User, Leave } from '../types';
import { PlusIcon } from './icons';
import { useAuth } from '../hooks/useAuth';

const MeetingForm: React.FC<{ meeting?: Meeting | null; onSave: (meeting: Partial<Meeting>) => void; onCancel: () => void; users: User[]; projects: Project[]; date: Date }> = ({ meeting, onSave, onCancel, users, projects, date }) => {
    const [title, setTitle] = useState(meeting?.title || '');
    const [startTime, setStartTime] = useState(meeting?.startTime || '09:00');
    const [endTime, setEndTime] = useState(meeting?.endTime || '10:00');
    const [participantIds, setParticipantIds] = useState<string[]>(meeting?.participantIds || []);
    const [projectId, setProjectId] = useState(meeting?.projectId || '');
    const [notes, setNotes] = useState(meeting?.notes || '');

    const handleUserToggle = (userId: string) => {
        setParticipantIds(prev => prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ id: meeting?.id, title, date: date.toISOString().split('T')[0], startTime, endTime, participantIds, projectId, notes });
    };
    
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{meeting ? 'Edit' : 'New'} Meeting</h2>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Meeting Title" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
            <div className="flex gap-4">
                <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
                <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
            </div>
            <select value={projectId} onChange={e => setProjectId(e.target.value)} className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded">
                <option value="">No Linked Project</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Participants</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-gray-50 dark:bg-gray-700 p-3 rounded max-h-32 overflow-y-auto">
                    {users.map(user => ( <div key={user.id} className="flex items-center">
                            <input type="checkbox" id={`part-${user.id}`} checked={participantIds.includes(user.id)} onChange={() => handleUserToggle(user.id)} className="w-4 h-4 text-indigo-600 rounded"/>
                            <label htmlFor={`part-${user.id}`} className="ml-2 text-sm">{user.username}</label>
                        </div>
                    ))}
                </div>
            </div>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notes" className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"></textarea>
            <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Save</button>
            </div>
        </form>
    );
};

const LeaveForm: React.FC<{ leave?: Leave | null; onSave: (leave: Partial<Leave>) => void; onCancel: () => void; date: Date }> = ({ leave, onSave, onCancel, date }) => {
    const { user } = useAuth();
    const [startDate, setStartDate] = useState(leave?.startDate || date.toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(leave?.endDate || date.toISOString().split('T')[0]);
    const [reason, setReason] = useState(leave?.reason || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ id: leave?.id, userId: user!.id, startDate, endDate, reason });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{leave ? 'Edit' : 'Request'} Leave</h2>
            <div className="flex gap-4">
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"/>
            </div>
            <textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="Reason for leave" required className="w-full bg-gray-50 dark:bg-gray-700 p-2 rounded"></textarea>
            <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-md">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Submit</button>
            </div>
        </form>
    );
}

const ScheduleModal: React.FC<{ onSaveMeeting: (m: Partial<Meeting>) => void; onSaveLeave: (l: Partial<Leave>) => void; onCancel: () => void; date: Date; users: User[]; projects: Project[]; meeting: Meeting | null; leave: Leave | null }> = 
({ onSaveMeeting, onSaveLeave, onCancel, date, users, projects, meeting, leave }) => {
    const [view, setView] = useState<'menu' | 'meeting' | 'leave'>(meeting ? 'meeting' : leave ? 'leave' : 'menu');

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-full max-w-lg">
                 <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Actions for {date.toLocaleDateString()}</h2>
                 {view === 'menu' && (
                     <div className="space-y-4">
                         <button onClick={() => setView('meeting')} className="w-full p-4 bg-indigo-600 text-white rounded-md">New Meeting</button>
                         <button onClick={() => setView('leave')} className="w-full p-4 bg-orange-600 text-white rounded-md">Request Leave</button>
                         <button onClick={onCancel} className="w-full p-4 bg-gray-200 dark:bg-gray-600 rounded-md mt-4">Cancel</button>
                     </div>
                 )}
                 {view === 'meeting' && <MeetingForm date={date} meeting={meeting} onSave={onSaveMeeting} onCancel={onCancel} users={users} projects={projects} />}
                 {view === 'leave' && <LeaveForm date={date} leave={leave} onSave={onSaveLeave} onCancel={onCancel} />}
            </div>
        </div>
    );
}

const Schedule: React.FC = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [leaves, setLeaves] = useState<Leave[]>([]);
    
    const [modalState, setModalState] = useState<{isOpen: boolean; date: Date | null; meeting: Meeting | null; leave: Leave | null}>({isOpen: false, date: null, meeting: null, leave: null});

    const loadData = async () => {
        setMeetings(await dbService.getData('meetings'));
        setProjects(await dbService.getData('projects'));
        setUsers(await dbService.getData('users'));
        setLeaves(await dbService.getData('leaves'));
    };

    useEffect(() => { loadData() }, []);
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const calendarGrid = useMemo(() => {
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
        const blanks = Array.from({ length: firstDay }, () => null);
        return [...blanks, ...days];
    }, [year, month]);

    const handleSaveMeeting = async (meetingData: Partial<Meeting>) => {
        const currentMeetings = await dbService.getData<Meeting>('meetings');
        const id = meetingData.id || dbService.generateId('meet');
        const updatedMeeting = { ...currentMeetings.find(m => m.id === id), ...meetingData, id } as Meeting;
        const updatedMeetings = [...currentMeetings.filter(m => m.id !== id), updatedMeeting];
        await dbService.saveData('meetings', updatedMeetings);
        loadData();
        setModalState({isOpen: false, date: null, meeting: null, leave: null});
    };
    
    const handleSaveLeave = async (leaveData: Partial<Leave>) => {
        const currentLeaves = await dbService.getData<Leave>('leaves');
        const id = leaveData.id || dbService.generateId('leave');
        const updatedLeave = { ...currentLeaves.find(l => l.id === id), ...leaveData, id, status: 'Pending' } as Leave;
        const updatedLeaves = [...currentLeaves.filter(l => l.id !== id), updatedLeave];
        await dbService.saveData('leaves', updatedLeaves);
        loadData();
        setModalState({isOpen: false, date: null, meeting: null, leave: null});
    };

    const openModal = (day: number | null) => {
        if (!day) return;
        setModalState({isOpen: true, date: new Date(year, month, day), meeting: null, leave: null});
    };
    
    const openEditModal = (item: Meeting | Leave) => {
        const isMeeting = 'startTime' in item;
        setModalState({
            isOpen: true,
            date: new Date(isMeeting ? item.date : item.startDate),
            meeting: isMeeting ? item : null,
            leave: !isMeeting ? item : null
        });
    }

    return (
        <div>
            {modalState.isOpen && modalState.date && (
                <ScheduleModal 
                    date={modalState.date} 
                    meeting={modalState.meeting}
                    leave={modalState.leave}
                    onSaveMeeting={handleSaveMeeting}
                    onSaveLeave={handleSaveLeave}
                    onCancel={() => setModalState({isOpen: false, date: null, meeting: null, leave: null})} 
                    users={users} 
                    projects={projects} 
                />
            )}
            <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{currentDate.toLocaleString('default', { month: 'long' })} {year}</h1>
                <div className="flex gap-2">
                    <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-md">Prev</button>
                    <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-md">Today</button>
                    <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-md">Next</button>
                </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center font-semibold text-gray-600 dark:text-gray-400 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day} className="truncate">{day}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {calendarGrid.map((day, index) => {
                    if (!day) return <div key={`blank-${index}`}></div>;
                    const fullDate = new Date(year, month, day);
                    const dateStr = fullDate.toISOString().split('T')[0];
                    const dayMeetings = meetings.filter(m => m.date === dateStr);
                    const dayDeadlines = projects.filter(p => p.dueDate.startsWith(dateStr));
                    const dayLeaves = leaves.filter(l => l.status === 'Approved' && dateStr >= l.startDate && dateStr <= l.endDate);
                    return (
                        <div key={day} className="bg-white dark:bg-gray-800 p-2 rounded-md h-28 md:h-32 lg:h-40 overflow-y-auto cursor-pointer" onClick={() => openModal(day)}>
                            <div className="font-bold text-sm md:text-base">{day}</div>
                            {dayMeetings.map(m => <div key={m.id} onClick={(e) => { e.stopPropagation(); openEditModal(m); }} className="text-xs bg-blue-100 dark:bg-blue-900 p-1 rounded my-1 truncate hover:ring-2 ring-blue-500">{m.startTime} {m.title}</div>)}
                            {dayDeadlines.map(p => <div key={p.id} className="text-xs bg-red-100 dark:bg-red-900 p-1 rounded my-1 truncate">Deadline: {p.name}</div>)}
                            {dayLeaves.map(l => <div key={l.id} onClick={(e) => { e.stopPropagation(); openEditModal(l); }} className="text-xs bg-orange-100 dark:bg-orange-900 p-1 rounded my-1 truncate hover:ring-2 ring-orange-500">Leave: {users.find(u=>u.id === l.userId)?.username}</div>)}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Schedule;