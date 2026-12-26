import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Input } from '../ui/Input';
import { Search, Users, RefreshCw } from 'lucide-react';
import { AdminUserRow } from './AdminUserRow';

export interface User {
    user_id: number;
    username: string;
    temporary_ban: string | null;
    permanent_ban: string | null;
    isOnline?: boolean;
}

interface TableProps {
    users: User[];
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    loading: boolean;
    actionLoading: Record<number, boolean>;
    onBan: (userId: number) => void;
    onTerminate: (userId: number) => void;
    onRevoke: (userId: number) => void;
}

export const AdminUserTable: React.FC<TableProps> = ({
    users,
    searchQuery,
    setSearchQuery,
    loading,
    actionLoading,
    onBan,
    onTerminate,
    onRevoke,
}) => {
    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <Card className="bg-black/40 backdrop-blur-md border-white/5 shadow-2xl rounded-2xl overflow-hidden">
            <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/5">
                <div>
                    <CardTitle className="text-lg font-bold">User Directory</CardTitle>
                    <CardDescription className="text-xs">Search, review stats, and manage system access privileges.</CardDescription>
                </div>
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by username..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 bg-white/5 border-white/10 focus:border-primary/40 rounded-xl h-10 text-sm focus:ring-1 focus:ring-primary/40"
                    />
                </div>
            </CardHeader>

            <CardContent className="p-0">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-3">
                        <RefreshCw className="w-8 h-8 text-primary animate-spin" />
                        <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Syncing database directory...</p>
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                        <Users className="w-12 h-12 stroke-[1.2] mb-3 text-muted-foreground/60" />
                        <p className="font-bold text-sm text-foreground">No users found</p>
                        <p className="text-xs">Try adjusting your search query</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/5 text-muted-foreground text-[10px] font-bold uppercase tracking-wider bg-white/[0.02]">
                                    <th className="p-4">User Details</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Moderation Status</th>
                                    <th className="p-4 text-right">Moderation Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredUsers.map((user) => (
                                    <AdminUserRow
                                        key={user.user_id}
                                        user={user}
                                        actionLoading={!!actionLoading[user.user_id]}
                                        onBan={onBan}
                                        onTerminate={onTerminate}
                                        onRevoke={onRevoke}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
