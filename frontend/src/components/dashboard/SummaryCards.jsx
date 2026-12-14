import { Link } from 'react-router-dom';
import { Wallet, ArrowDownLeft, ArrowUpRight, BarChart3, CreditCard } from 'lucide-react';

export function formatRupiah(amount) {
    const num = Number(amount) || 0;
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(num);
}

export default function SummaryCards({ summary }) {
    const data = summary || {
        total_saldo: 0,
        total_pemasukan: 0,
        total_pengeluaran: 0,
        total_transaksi: 0,
    };

    return (
        <div className="space-y-4">
        <div className="relative overflow-hidden rounded-2xl bg-[#141414] text-[#F4F1EA] border-2 border-[#141414] shadow-[5px_5px_0px_#D99B26] p-6">
            <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 w-40 h-40 bg-amber-400/20 rotate-12 border-l-2 border-amber-400/40"
            />
            <div
            aria-hidden="true"
            className="pointer-events-none absolute right-6 bottom-0 w-24 h-2 bg-amber-400 -skew-x-12"
            />

            <div className="relative flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#141414] flex items-center justify-center border border-amber-200">
                <Wallet className="w-5 h-5 stroke-[2.25]" />
                </div>
                <div>
                <span className="block text-[10px] font-black tracking-[0.2em] text-amber-400 uppercase">
                    TOTAL VAULT BALANCE
                </span>
                <span className="text-xs text-neutral-400">
                    {data.total_transaksi || 0} transactions recorded
                </span>
                </div>
            </div>

            <span className="px-2.5 py-1 rounded-md bg-neutral-900 border border-amber-400/40 text-amber-300 font-mono text-[11px] font-bold">
                IDR
            </span>
            </div>

            <div className="relative">
            <p
                className={`text-2xl sm:text-3xl font-black tracking-tight break-all ${
                data.total_saldo < 0 ? 'text-rose-400' : 'text-white'
                }`}
            >
                {formatRupiah(data.total_saldo)}
            </p>
            </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="hm-card rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-[#141414] px-2 py-0.5 rounded-md">
                <ArrowDownLeft className="w-3.5 h-3.5" />
                Income
                </span>
                <p className="mt-2 text-base sm:text-lg font-black text-emerald-700">
                +{formatRupiah(data.total_pemasukan)}
                </p>
            </div>
            </div>

            <div className="hm-card rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-rose-800 bg-rose-100 border border-[#141414] px-2 py-0.5 rounded-md">
                <ArrowUpRight className="w-3.5 h-3.5" />
                Expense
                </span>
                <p className="mt-2 text-base sm:text-lg font-black text-rose-700">
                -{formatRupiah(data.total_pengeluaran)}
                </p>
            </div>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
            <Link
            to="/wallets"
            className="hm-btn-press hm-card-sm rounded-xl p-3 flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-wider"
            >
            <span className="w-8 h-8 rounded-lg bg-amber-300 border border-[#141414] flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
            </span>
            <span>Wallets</span>
            </Link>

            <Link
            to="/reports"
            className="hm-btn-press hm-card-sm rounded-xl p-3 flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-wider"
            >
            <span className="w-8 h-8 rounded-lg bg-[#141414] text-amber-400 flex items-center justify-center">
                <BarChart3 className="w-4 h-4" />
            </span>
            <span>Reports</span>
            </Link>
        </div>
        </div>
    );
}