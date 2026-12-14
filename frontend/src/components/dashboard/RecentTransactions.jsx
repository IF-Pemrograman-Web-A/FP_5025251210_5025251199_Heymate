import { Link } from 'react-router-dom';
import { ArrowUpRight, ReceiptText } from 'lucide-react';
import CategoryIcon from '../common/CategoryIcon';
import { formatRupiah } from './SummaryCards';

export default function RecentTransactions({ transactions = [] }) {
    return (
        <div className="hm-card rounded-2xl p-5 sm:p-6 h-full flex flex-col">
        <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b-2 border-[#141414]">
            <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-md bg-[#141414] text-amber-400 text-[11px] font-black uppercase tracking-wider -skew-x-6">
                HISTORY
            </span>
            <h2 className="text-base sm:text-lg font-black tracking-tight text-[#141414]">
                Transaction History
            </h2>
            </div>

            <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider px-3 py-1.5 rounded-lg bg-amber-300 border border-[#141414] hover:bg-amber-400 transition-colors"
            >
            <span>View All</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
        </div>

        {transactions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-400 bg-[#F4F1EA]/70 py-14 px-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-300 border-2 border-[#141414] shadow-[3px_3px_0px_#141414] flex items-center justify-center mb-3">
                <ReceiptText className="w-6 h-6 text-[#141414]" />
            </div>
            <p className="font-extrabold text-sm text-[#141414]">
                No transaction history yet
            </p>
            <p className="text-xs text-neutral-600 mt-1 max-w-xs">
                Record your first income or expense using the <span className="font-bold">+ Add</span> button at the top right.
            </p>
            </div>
        ) : (
            <div className="space-y-3">
            {transactions.slice(0, 6).map((tx) => {
                const isIncome = tx.tipe === 'pemasukan';
                return (
                <div
                    key={tx.id}
                    className="hm-card-sm rounded-xl px-4 py-3 flex items-center justify-between gap-3 hover:bg-amber-50/70 transition-colors"
                >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                    <CategoryIcon icon={tx.category_ikon || tx.ikon} />
                    <div className="min-w-0">
                        <p className="font-extrabold text-sm text-[#141414] truncate">
                        {tx.wallet_nama || 'Wallet'}
                        </p>
                        <p className="text-xs text-neutral-600 truncate">
                        {tx.catatan || tx.category_nama || 'Transaction'}
                        </p>
                    </div>
                    </div>

                    <div className="text-right shrink-0">
                    <span
                        className={`block font-black text-sm ${
                        isIncome ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                    >
                        {isIncome ? '+' : '-'}
                        {formatRupiah(tx.nominal)}
                    </span>
                    <span className="text-[11px] font-medium text-neutral-500">
                        {tx.category_nama ? `${tx.category_nama} • ` : ''}
                        {tx.tanggal}
                    </span>
                    </div>
                </div>
                );
            })}
            </div>
        )}
        </div>
    );
}