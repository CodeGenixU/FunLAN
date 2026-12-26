import React from 'react';
import { Button } from '../ui/Button';
import { RefreshCw, Activity } from 'lucide-react';

interface HeaderProps {
    loading: boolean;
    onRefresh: () => void;
}

export const AdminHeader: React.FC<HeaderProps> = ({ loading, onRefresh }) => {
    return (
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-white/5 pb-6">
            <div>
                <div className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-red-500 animate-pulse" />
                    <h2 className="text-2xl font-black tracking-tight text-foreground">
                        Control Room
                    </h2>
                </div>
                <p className="text-muted-foreground text-xs mt-1 font-medium">
                    Real-time monitoring of registered user sessions, authentication logs, and active bans.
                </p>
            </div>
            <Button 
                variant="glass" 
                onClick={onRefresh} 
                className="flex items-center gap-2 border border-white/10 hover:border-white/20 self-start shadow-md bg-white/5"
            >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
            </Button>
        </div>
    );
};
