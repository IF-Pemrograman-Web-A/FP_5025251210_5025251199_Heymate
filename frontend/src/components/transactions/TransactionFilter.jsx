import { RotateCcw, Search } from 'lucide-react';
import Button from '../common/Button';

export default function TransactionFilter({
    filters,
    onChange,
    onReset,
    wallets = [],
    categories = [],
    showSearch = false,
}) {
    const handleFieldChange = (key, value) => {
        onChange({
        ...filters,
        [key]: value,
        });
    };

    const inputClass =
        'w-full rounded-lg border-2 border-[#141414] bg-white px-3 py-2 text-sm font-medium text-[#141414] focus:bg-amber-50 focus:outline-none';

    return (
        <div className="hm-card rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-neutral-700 mb-1">
                From Date
            </label>
            <input
                type="date"
                value={filters.dari || ''}
                onChange={(e) => handleFieldChange('dari', e.target.value)}
                className={inputClass}
            />
            </div>

            <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-neutral-700 mb-1">
                To Date
            </label>
            <input
                type="date"
                value={filters.sampai || ''}
                onChange={(e) => handleFieldChange('sampai', e.target.value)}
                className={inputClass}
            />
            </div>

            <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-neutral-700 mb-1">
                Type
            </label>
            <select
                value={filters.tipe || ''}
                onChange={(e) => handleFieldChange('tipe', e.target.value)}
                className={inputClass}
            >
                <option value="">All Types</option>
                <option value="pemasukan">Income</option>
                <option value="pengeluaran">Expense</option>
            </select>
            </div>

            <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-neutral-700 mb-1">
                Wallet
            </label>
            <select
                value={filters.wallet_id || ''}
                onChange={(e) => handleFieldChange('wallet_id', e.target.value)}
                className={inputClass}
            >
                <option value="">All Wallets</option>
                {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                    {w.nama}
                </option>
                ))}
            </select>
            </div>

            <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-neutral-700 mb-1">
                Category
            </label>
            <select
                value={filters.category_id || ''}
                onChange={(e) => handleFieldChange('category_id', e.target.value)}
                className={inputClass}
            >
                <option value="">All Categories</option>
                {categories.map((c) => (
                <option key={c.id} value={c.id}>
                    {c.ikon ? `${c.ikon} ` : ''}
                    {c.nama}
                </option>
                ))}
            </select>
            </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {showSearch ? (
            <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-neutral-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                type="text"
                placeholder="Search transaction notes..."
                value={filters.q || ''}
                onChange={(e) => handleFieldChange('q', e.target.value)}
                className={`${inputClass} pl-9`}
                />
            </div>
            ) : (
            <div />
            )}

            <Button variant="secondary" size="sm" onClick={onReset}>
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
            </Button>
        </div>
        </div>
    );
    }