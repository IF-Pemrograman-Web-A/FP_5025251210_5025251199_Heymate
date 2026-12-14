import { formatRupiah } from './SummaryCards';

function formatMonth(ym) {
    if (!ym) return '-';
    const [year, month] = ym.split('-');
    const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const idx = parseInt(month, 10) - 1;
    const monthName = names[idx] ? names[idx] : month;
    return `${monthName} ${year}`;
}

export default function MonthlyChart({ data = [] }) {
    if (!data || data.length === 0) {
        return (
        <div className="hm-card rounded-2xl p-6">
            <div className="flex items-center gap-2.5 mb-3">
            <span className="px-2.5 py-1 rounded-md bg-[#141414] text-amber-400 text-[11px] font-black uppercase tracking-wider -skew-x-6">
                TREND
            </span>
            <h2 className="text-base font-black text-[#141414]">Monthly Cash Flow</h2>
            </div>
            <p className="text-sm text-neutral-600 py-8 text-center rounded-xl border-2 border-dashed border-neutral-400 bg-[#F4F1EA]/60">
            No transaction data available for the selected period.
            </p>
        </div>
        );
    }

    const maxVal = Math.max(
        ...data.flatMap((item) => [Number(item.pemasukan) || 0, Number(item.pengeluaran) || 0]),
        1
    );

    return (
        <div className="hm-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b-2 border-[#141414]">
            <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-md bg-[#141414] text-amber-400 text-[11px] font-black uppercase tracking-wider -skew-x-6">
                TREND
            </span>
            <h2 className="text-base font-black text-[#141414]">Monthly Cash Flow</h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-extrabold uppercase tracking-wider text-[#141414]">
            <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-emerald-600 border border-[#141414]" />
                Income
            </span>
            <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-rose-600 border border-[#141414]" />
                Expense
            </span>
            </div>
        </div>

        <div className="space-y-4">
            {data.map((item) => {
            const incomePct = Math.round(((Number(item.pemasukan) || 0) / maxVal) * 100);
            const expensePct = Math.round(((Number(item.pengeluaran) || 0) / maxVal) * 100);

            return (
                <div key={item.bulan} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-[#141414]">{formatMonth(item.bulan)}</span>
                    <div className="flex items-center gap-3 font-bold">
                    <span className="text-emerald-700">+{formatRupiah(item.pemasukan)}</span>
                    <span className="text-rose-700">-{formatRupiah(item.pengeluaran)}</span>
                    </div>
                </div>

                <div className="space-y-1.5">
                    <div className="h-3 w-full rounded-md bg-neutral-200 border border-[#141414] overflow-hidden">
                    <div
                        className="h-full bg-emerald-600 transition-all duration-500"
                        style={{ width: `${incomePct}%` }}
                    />
                    </div>
                    <div className="h-3 w-full rounded-md bg-neutral-200 border border-[#141414] overflow-hidden">
                    <div
                        className="h-full bg-rose-600 transition-all duration-500"
                        style={{ width: `${expensePct}%` }}
                    />
                    </div>
                </div>
                </div>
            );
            })}
        </div>
        </div>
    );
}