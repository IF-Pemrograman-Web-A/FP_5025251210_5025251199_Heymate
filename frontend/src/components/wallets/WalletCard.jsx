import { ArrowDownLeft, ArrowUpRight, Banknote, Landmark, Pencil, Smartphone, Trash2, Wallet } from 'lucide-react';
import { formatRupiah } from '../dashboard/SummaryCards';

const JENIS = {
    tunai: { label: 'Cash', Icon: Banknote },
    bank: { label: 'Bank', Icon: Landmark },
    ewallet: { label: 'E-Money', Icon: Smartphone },
};

/** Satu kotak "bubble" persegi panjang berisi label dan angka. */
export function StatBubble({ label, value, tone = 'neutral', Icon }) {
    const tones = {
        inflow: 'bg-emerald-50 text-emerald-700',
        outflow: 'bg-rose-50 text-rose-700',
        neutral: 'bg-amber-100 text-[#141414]',
        dark: 'bg-[#141414] text-amber-400',
    };

    return (
        <div
            className={`rounded-2xl border-2 border-[#141414] shadow-[3px_3px_0px_#141414] px-3.5 py-3 min-w-0 ${tones[tone]}`}
        >
            <span
                className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-wider ${
                    tone === 'dark' ? 'text-amber-300' : 'text-neutral-700'
                }`}
            >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                {label}
            </span>
            <p className="mt-1 text-xs sm:text-sm font-black whitespace-nowrap leading-tight">{value}</p>
        </div>
    );
}

export default function WalletCard({ wallet, inflow, outflow, onEdit, onDelete, deleting = false }) {
    const { label, Icon } = JENIS[wallet.jenis] || { label: wallet.jenis, Icon: Wallet };
    const total = Number(wallet.saldo) || 0;
    const tampil = (n) => (n === null || n === undefined ? '-' : formatRupiah(n));

    return (
        <div className="hm-card rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b-2 border-[#141414]">
                <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-amber-400 border-2 border-[#141414] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                        <p className="font-black text-base truncate">{wallet.nama}</p>
                        <p className="text-[11px] text-neutral-600">
                            Starting balance {formatRupiah(wallet.saldo_awal)}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2.5 py-1 rounded-md bg-[#141414] text-amber-400 text-[11px] font-black uppercase tracking-wider -skew-x-6">
                        {label}
                    </span>
                    {onEdit && (
                        <button
                            type="button"
                            onClick={() => onEdit(wallet)}
                            disabled={deleting}
                            title="Edit wallet"
                            className="p-1.5 rounded-lg bg-amber-300 border-2 border-[#141414] text-[#141414] hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                            <Pencil className="w-4 h-4" />
                        </button>
                    )}
                    {onDelete && (
                        <button
                            type="button"
                            onClick={() => onDelete(wallet)}
                            disabled={deleting}
                            title="Delete wallet"
                            className="p-1.5 rounded-lg bg-rose-400 border-2 border-[#141414] text-[#141414] hover:bg-rose-500 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <StatBubble label="Inflow" tone="inflow" Icon={ArrowDownLeft} value={inflow == null ? '-' : `+${tampil(inflow)}`} />
                <StatBubble label="Outflow" tone="outflow" Icon={ArrowUpRight} value={outflow == null ? '-' : `-${tampil(outflow)}`} />
                <StatBubble label="Total" tone={total < 0 ? 'outflow' : 'dark'} Icon={Wallet} value={formatRupiah(total)} />
            </div>
        </div>
    );
}