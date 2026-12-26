import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { ShieldAlert, Users, Ban } from 'lucide-react';

interface StatsProps {
    stats: {
        total: number;
        online: number;
        tempBanned: number;
        permBanned: number;
    };
}

export const AdminStats: React.FC<StatsProps> = ({ stats }) => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-blue-500/10 via-black/40 to-black/20 border-blue-500/20 backdrop-blur-md shadow-lg shadow-blue-500/5 transition-all duration-300 hover:scale-[1.02]">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-semibold tracking-wider text-blue-400 uppercase">Total Users</CardTitle>
                    <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
                        <Users className="w-4 h-4 text-blue-400" />
                    </div>
                </CardHeader>
                <CardContent className="pt-2">
                    <div className="text-3xl font-black tracking-tight">{stats.total}</div>
                    <p className="text-[10px] text-muted-foreground mt-1 font-medium uppercase tracking-wider">Registered accounts</p>
                </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500/10 via-black/40 to-black/20 border-green-500/20 backdrop-blur-md shadow-lg shadow-green-500/5 transition-all duration-300 hover:scale-[1.02]">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-semibold tracking-wider text-green-400 uppercase">Active Online</CardTitle>
                    <div className="p-2 bg-green-500/10 rounded-lg border border-green-500/20 flex items-center justify-center">
                        <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
                    </div>
                </CardHeader>
                <CardContent className="pt-2">
                    <div className="text-3xl font-black tracking-tight text-green-400">{stats.online}</div>
                    <p className="text-[10px] text-muted-foreground mt-1 font-medium uppercase tracking-wider">Currently connected</p>
                </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-500/10 via-black/40 to-black/20 border-amber-500/20 backdrop-blur-md shadow-lg shadow-amber-500/5 transition-all duration-300 hover:scale-[1.02]">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-semibold tracking-wider text-amber-400 uppercase">Temp Banned</CardTitle>
                    <div className="p-2 bg-amber-500/10 rounded-lg border border-amber-500/20">
                        <Ban className="w-4 h-4 text-amber-400" />
                    </div>
                </CardHeader>
                <CardContent className="pt-2">
                    <div className="text-3xl font-black tracking-tight text-amber-400">{stats.tempBanned}</div>
                    <p className="text-[10px] text-muted-foreground mt-1 font-medium uppercase tracking-wider">24-hour suspensions</p>
                </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-red-500/10 via-black/40 to-black/20 border-red-500/20 backdrop-blur-md shadow-lg shadow-red-500/5 transition-all duration-300 hover:scale-[1.02]">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-semibold tracking-wider text-red-400 uppercase">Permanent Bans</CardTitle>
                    <div className="p-2 bg-red-500/10 rounded-lg border border-red-500/20">
                        <ShieldAlert className="w-4 h-4 text-red-400" />
                    </div>
                </CardHeader>
                <CardContent className="pt-2">
                    <div className="text-3xl font-black tracking-tight text-red-500">{stats.permBanned}</div>
                    <p className="text-[10px] text-muted-foreground mt-1 font-medium uppercase tracking-wider">Account terminations</p>
                </CardContent>
            </Card>
        </div>
    );
};
