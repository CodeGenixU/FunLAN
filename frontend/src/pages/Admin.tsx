import React, { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext';
import api from '../lib/axios';
import { toast } from 'react-toastify';
import { AdminHeader } from '../components/admin/AdminHeader';
import { AdminStats } from '../components/admin/AdminStats';
import { AdminUserTable, type User } from '../components/admin/AdminUserTable';

const Admin: React.FC = () => {
    const { socket } = useSocket();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [actionLoading, setActionLoading] = useState<Record<number, boolean>>({});

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersRes, activeUsersRes] = await Promise.all([
                api.get('/admin/users'),
                api.get('/api/active-users')
            ]);

            if (usersRes.data.status === 'success' && activeUsersRes.data.status === 'success') {
                const allUsers = usersRes.data.data as User[];
                const activeUsers = activeUsersRes.data.data as { user_id: number; username: string }[];
                const activeIds = new Set(activeUsers.map(u => u.user_id));

                const updatedUsers = allUsers.map(user => ({
                    ...user,
                    isOnline: activeIds.has(user.user_id)
                }));

                setUsers(updatedUsers);
            }
        } catch (error) {
            console.error('Error fetching admin data:', error);
            toast.error('Failed to load user management data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (!socket) return;

        const handleUserBanned = (payload: any) => {
            if (payload.status === 'success') {
                const { user_id } = payload.data;
                setUsers(prev => prev.map(u => 
                    u.user_id === user_id 
                        ? { ...u, temporary_ban: new Date().toISOString(), isOnline: false } 
                        : u
                ));
                toast.warning(`User ${payload.data.username} has been temporarily banned`);
            }
        };

        const handleUserTerminated = (payload: any) => {
            if (payload.status === 'success') {
                const { user_id } = payload.data;
                setUsers(prev => prev.map(u => 
                    u.user_id === user_id 
                        ? { ...u, permanent_ban: new Date().toISOString(), isOnline: false } 
                        : u
                ));
                toast.error(`User ${payload.data.username} has been permanently banned`);
            }
        };

        const handleUserRevoked = (payload: any) => {
            if (payload.status === 'success') {
                const { user_id } = payload.data;
                setUsers(prev => prev.map(u => 
                    u.user_id === user_id 
                        ? { ...u, temporary_ban: null, permanent_ban: null } 
                        : u
                ));
                toast.success(`Bans revoked for ${payload.data.username}`);
            }
        };

        const handleUserJoined = (payload: any) => {
            if (payload.status === 'success') {
                const { user_id } = payload.data;
                setUsers(prev => prev.map(u => 
                    u.user_id === user_id ? { ...u, isOnline: true } : u
                ));
            }
        };

        const handleUserLeft = (payload: any) => {
            if (payload.status === 'success') {
                const { user_id } = payload.data;
                setUsers(prev => prev.map(u => 
                    u.user_id === user_id ? { ...u, isOnline: false } : u
                ));
            }
        };

        socket.on('user_banned', handleUserBanned);
        socket.on('user_terminated', handleUserTerminated);
        socket.on('user_revoke', handleUserRevoked);
        socket.on('user_joined', handleUserJoined);
        socket.on('disconnection_established', handleUserLeft);

        return () => {
            socket.off('user_banned', handleUserBanned);
            socket.off('user_terminated', handleUserTerminated);
            socket.off('user_revoke', handleUserRevoked);
            socket.off('user_joined', handleUserJoined);
            socket.off('disconnection_established', handleUserLeft);
        };
    }, [socket]);

    const handleBan = (userId: number) => {
        if (!socket) return;
        setActionLoading(prev => ({ ...prev, [userId]: true }));
        socket.emit('ban', userId);
        setTimeout(() => setActionLoading(prev => ({ ...prev, [userId]: false })), 1000);
    };

    const handleTerminate = (userId: number) => {
        if (!socket) return;
        setActionLoading(prev => ({ ...prev, [userId]: true }));
        socket.emit('terminate', userId);
        setTimeout(() => setActionLoading(prev => ({ ...prev, [userId]: false })), 1000);
    };

    const handleRevoke = (userId: number) => {
        if (!socket) return;
        setActionLoading(prev => ({ ...prev, [userId]: true }));
        socket.emit('revoke', userId);
        setTimeout(() => setActionLoading(prev => ({ ...prev, [userId]: false })), 1000);
    };

    const stats = {
        total: users.length,
        online: users.filter(u => u.isOnline).length,
        tempBanned: users.filter(u => u.temporary_ban && !u.permanent_ban).length,
        permBanned: users.filter(u => u.permanent_ban).length
    };

    return (
        <div className="flex-1 overflow-y-auto p-6 space-y-6 max-w-7xl mx-auto w-full">
            <AdminHeader loading={loading} onRefresh={fetchData} />
            <AdminStats stats={stats} />
            <AdminUserTable
                users={users}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                loading={loading}
                actionLoading={actionLoading}
                onBan={handleBan}
                onTerminate={handleTerminate}
                onRevoke={handleRevoke}
            />
        </div>
    );
};

export default Admin;
