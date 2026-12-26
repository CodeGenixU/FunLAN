import React from 'react';
import { Button } from '../ui/Button';
import { ShieldCheck, UserCheck, UserX } from 'lucide-react';
import type { User } from './AdminUserTable';

interface RowProps {
    user: User;
    actionLoading: boolean;
    onBan: (userId: number) => void;
    onTerminate: (userId: number) => void;
    onRevoke: (userId: number) => void;
}

export const AdminUserRow: React.FC<RowProps> = ({
    user,
    actionLoading,
    onBan,
    onTerminate,
    onRevoke,
}) => {
    const isTempBanned = !!user.temporary_ban && !user.permanent_ban;
    const isPermBanned = !!user.permanent_ban;
    const isBanned = isTempBanned || isPermBanned;

    return (
        <tr className="hover:bg-white/[0.01] transition-all duration-200">
            <td className="p-4">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shadow-md relative border border-white/10 ${
                        isBanned 
                            ? 'bg-red-500/10 text-red-400' 
                            : user.isOnline 
                                ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                                : 'bg-white/5 text-muted-foreground'
                    }`}>
                        {user.username.substring(0, 2).toUpperCase()}
                        {user.isOnline && (
                            <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-background animate-pulse" />
                        )}
                    </div>
                    <div>
                        <div className="font-bold text-sm text-foreground">{user.username}</div>
                        <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">ID: {user.user_id}</div>
                    </div>
                </div>
            </td>
            <td className="p-4">
                {isPermBanned ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
                        Terminated
                    </span>
                ) : isTempBanned ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        Suspended
                    </span>
                ) : user.isOnline ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-green-500/10 text-green-400 border border-green-500/20">
                        Online
                    </span>
                ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-white/5 text-muted-foreground border border-white/5">
                        Offline
                    </span>
                )}
            </td>
            <td className="p-4 text-xs font-medium text-muted-foreground">
                {isPermBanned && (
                    <span className="text-red-400/90 bg-red-500/5 px-2 py-1 rounded-md border border-red-500/10">Banned on: {new Date(user.permanent_ban!).toLocaleString()}</span>
                )}
                {isTempBanned && (
                    <span className="text-amber-400/90 bg-amber-500/5 px-2 py-1 rounded-md border border-amber-500/10">Suspended on: {new Date(user.temporary_ban!).toLocaleString()}</span>
                )}
                {!isBanned && <span className="italic text-white/20">Clean record</span>}
            </td>
            <td className="p-4 text-right">
                <div className="flex items-center justify-end gap-2">
                    {isBanned ? (
                        <Button
                            variant="glass"
                            size="sm"
                            disabled={actionLoading}
                            onClick={() => onRevoke(user.user_id)}
                            className="border border-green-500/30 hover:bg-green-500/10 text-green-400 flex items-center gap-1 text-xs font-bold rounded-lg transition-all duration-200"
                        >
                            <ShieldCheck className="w-3.5 h-3.5" /> Revoke Bans
                        </Button>
                    ) : (
                        <>
                            <Button
                                variant="glass"
                                size="sm"
                                disabled={actionLoading}
                                onClick={() => onBan(user.user_id)}
                                className="border border-amber-500/30 hover:bg-amber-500/10 text-amber-400 flex items-center gap-1 text-xs font-bold rounded-lg transition-all duration-200"
                            >
                                <UserX className="w-3.5 h-3.5" /> Suspend (Temp)
                            </Button>
                            <Button
                                variant="destructive"
                                size="sm"
                                disabled={actionLoading}
                                onClick={() => onTerminate(user.user_id)}
                                className="flex items-center gap-1 text-xs font-bold rounded-lg transition-all duration-200"
                            >
                                <UserCheck className="w-3.5 h-3.5" /> Terminate
                            </Button>
                        </>
                    )}
                </div>
            </td>
        </tr>
    );
};
