import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';
import { Sidebar } from './Sidebar';
import { Shield, ArrowLeft } from 'lucide-react';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const location = useLocation();
    const isAuthPage = ['/login', '/signup'].includes(location.pathname);
    const isAdminPage = location.pathname === '/admin';
    const [isCollapsed, setIsCollapsed] = useState(false);

    if (isAuthPage) {
        return (
            <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden bg-background text-foreground">
                <div className="absolute top-4 right-4 z-50">
                    <ThemeToggle />
                </div>
                <div className="relative z-10 w-full max-w-md">
                    {children}
                </div>
            </div>
        );
    }

    if (isAdminPage) {
        return (
            <div className="min-h-screen w-full flex flex-col bg-background text-foreground overflow-x-hidden">
                {/* Dedicated Admin Header */}
                <header className="border-b border-white/5 bg-black/30 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-50">
                    <div className="flex items-center gap-3">
                        <div className="bg-red-500/10 p-2 rounded-xl border border-red-500/20 shadow-lg shadow-red-500/5">
                            <Shield className="text-red-500 w-5 h-5 animate-pulse" />
                        </div>
                        <div>
                            <h1 className="text-base font-bold tracking-tight bg-gradient-to-r from-red-400 via-pink-500 to-primary bg-clip-text text-transparent">
                                FunLAN Admin Control Panel
                            </h1>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Secure Dashboard</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                        <a 
                            href="/common-chat" 
                            className="text-xs font-semibold px-4 py-2 border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-foreground rounded-xl transition-all duration-200 flex items-center gap-1.5"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" /> Back to Chat
                        </a>
                    </div>
                </header>
                
                <main className="flex-1 bg-secondary/5 relative">
                    <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
                        style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '32px 32px' }}>
                    </div>
                    <div className="relative z-10 h-full w-full">
                        {children}
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
            <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col bg-secondary/10 relative">
                {/* Chat Background Pattern */}
                <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '24px 24px' }}>
                </div>

                <div className="relative z-10 flex-1 flex flex-col h-full overflow-hidden">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
