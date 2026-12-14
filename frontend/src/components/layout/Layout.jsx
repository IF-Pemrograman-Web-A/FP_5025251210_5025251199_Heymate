import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
    Home,
    ArrowLeftRight,
    Tags,
    Wallet,
    BarChart3,
    User,
    X,
    Plus,
} from 'lucide-react';

const MENU_ITEMS = [
    { to: '/', label: 'HOME', sub: 'Dashboard Overview', icon: Home },
    { to: '/transactions', label: 'TRANSACTION', sub: 'History & Records', icon: ArrowLeftRight },
    { to: '/wallets', label: 'WALLET', sub: 'Manage Accounts', icon: Wallet },
    { to: '/categories', label: 'CATEGORY', sub: 'Budget Tags', icon: Tags },
    { to: '/reports', label: 'REPORT', sub: 'Analytics & Charts', icon: BarChart3 },
    { to: '/login', label: 'ACCOUNT', sub: 'User Profile', icon: User },
];

export function CoinLogo({ className = 'w-12 h-12' }) {
    return (
        <img
        src="/HeyMate.png"
        alt="Heymate"
        className={`rounded-full object-contain select-none ${className}`}
        />
    );
}

export default function Layout({ children, rightAction = null }) {
    const [drawerOpen, setDrawerOpen] = useState(false);

    return (
        <div className="min-h-screen text-[#141414] relative overflow-x-hidden flex flex-col">
        <div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 right-0 w-80 h-80 bg-amber-300/25 -rotate-12 translate-x-32 -translate-y-32 border-b-2 border-[#141414]/15"
        />
        <div
            aria-hidden="true"
            className="pointer-events-none fixed bottom-0 left-0 w-72 h-72 bg-[#141414]/[0.04] rotate-12 -translate-x-28 translate-y-28 border-t-2 border-[#141414]/15"
        />

        {drawerOpen && (
            <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-40 bg-neutral-950/60 backdrop-blur-[2px] transition-opacity"
            />
        )}

        <aside
            className={`fixed top-0 left-0 z-50 h-full w-72 bg-[#141414] text-[#F4F1EA] border-r-2 border-amber-400 shadow-2xl p-6 flex flex-col justify-between transition-transform duration-200 ease-out ${
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
            <div>
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-neutral-800">
                <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 cursor-pointer group"
                >
                <div className="rounded-full p-0.5 bg-amber-400 transition-transform group-hover:rotate-12">
                    <CoinLogo className="w-11 h-11" />
                </div>
                <div className="text-left">
                    <span className="block font-black text-lg tracking-wide text-amber-400 leading-none">
                    HeyMate
                    </span>
                    <span className="text-[10px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                    Smart Vault
                    </span>
                </div>
                </button>

                <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close Menu"
                className="p-2 rounded-lg border border-neutral-700 text-neutral-300 hover:bg-amber-400 hover:text-neutral-950 hover:border-amber-400 transition-colors cursor-pointer"
                >
                <X className="w-4 h-4" />
                </button>
            </div>

            <nav className="flex flex-col gap-2.5">
                {MENU_ITEMS.map(({ to, label, sub, icon: Icon }) => (
                <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                    `group relative flex items-center gap-3.5 px-4 py-3 rounded-xl border-2 transition-all duration-150 ${
                        isActive
                        ? 'bg-amber-400 border-amber-300 text-neutral-950 -skew-x-3 translate-x-1 shadow-[4px_4px_0px_#D99B26]'
                        : 'bg-neutral-900/90 border-neutral-800 text-neutral-200 hover:border-amber-400/60 hover:translate-x-1'
                    }`
                    }
                >
                    {({ isActive }) => (
                    <>
                        <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
                            isActive
                            ? 'bg-neutral-950 text-amber-400 border-neutral-950'
                            : 'bg-neutral-800 text-amber-400 border-neutral-700 group-hover:bg-amber-400 group-hover:text-neutral-950'
                        }`}
                        >
                        <Icon className="w-4 h-4" />
                        </div>
                        <div className="leading-tight">
                        <span className="block font-black text-xs tracking-wider">
                            {label}
                        </span>
                        <span
                            className={`block text-[11px] ${
                            isActive ? 'text-neutral-800 font-medium' : 'text-neutral-400'
                            }`}
                        >
                            {sub}
                        </span>
                        </div>
                    </>
                    )}
                </NavLink>
                ))}
            </nav>
            </div>

            <div className="pt-4 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-500">
            <span>PERSONAL FINANCE</span>
            <span className="px-2 py-0.5 rounded bg-neutral-800 text-amber-400 font-mono font-bold">
                v1.0
            </span>
            </div>
        </aside>

        <header className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-5 pb-4 flex items-center justify-between gap-4">
            <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            title="Open Navigation Menu"
            className="group flex items-center gap-3 cursor-pointer focus:outline-none"
            >
            <div className="rounded-full p-0.5 bg-[#141414] shadow-[3px_3px_0px_#D99B26] transition-transform duration-150 group-hover:scale-105 group-active:scale-95">
                <CoinLogo className="w-11 h-11" />
            </div>
            <div className="text-left">
                <span className="block font-black text-base tracking-tight text-[#141414] leading-none">
                HeyMate
                </span>
                <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-amber-300 border border-[#141414] text-[#141414]">
                Menu ☰
                </span>
            </div>
            </button>

            {rightAction || (
            <Link
                to="/transactions"
                title="Add New Transaction"
                className="hm-btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 border-2 border-[#141414] shadow-[3px_3px_0px_#141414] text-[#141414] font-extrabold text-xs uppercase tracking-wider"
            >
                <Plus className="w-4 h-4 stroke-[2.75]" />
                <span>Add</span>
            </Link>
            )}
        </header>

        <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 pb-12">
            {children}
        </main>
        </div>
    );
}