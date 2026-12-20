import { useEffect, useState } from 'react';
import Layout from '../components/layout/Layout';
import TransactionFilter from '../components/transactions/TransactionFilter';
import MonthlyChart from '../components/dashboard/MonthlyChart';
import CategoryIcon from '../components/common/CategoryIcon';
import Loading from '../components/common/Loading';
import Alert from '../components/common/Alert';
import { formatRupiah } from '../components/dashboard/SummaryCards';
import { getReports } from '../services/reports';
import { apiRequest } from '../services/api';

/**
 * Author : Aqsan
 * Halaman laporan keuangan (filter, total pemasukan/pengeluaran, grafik bulanan, & rincian kategori).
 * status : dipanggil oleh App.jsx (route /reports).
 */

const INITIAL_FILTERS = {
    dari: '',
    sampai: '',
    tipe: '',
    wallet_id: '',
    category_id: '',
};

export default function Reports() {
    const [filters, setFilters] = useState(INITIAL_FILTERS);
    const [report, setReport] = useState(null);
    const [wallets, setWallets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        apiRequest('/wallets.php')
        .then((res) => setWallets(Array.isArray(res) ? res : res?.wallets || []))
        .catch(() => setWallets([]));

        apiRequest('/categories.php')
        .then((res) => setCategories(Array.isArray(res) ? res : res?.categories || []))
        .catch(() => setCategories([]));
    }, []);

    useEffect(() => {
        let active = true;

        async function fetchReport() {
        setLoading(true);
        setError('');
        try {
            const data = await getReports(filters);
            if (active) {
            setReport(data);
            }
        } catch (err) {
            if (active) {
            setError(err.message || 'Failed to load financial report.');
            }
        } finally {
            if (active) {
            setLoading(false);
            }
        }
        }

        fetchReport();
        return () => {
        active = false;
        };
    }, [filters]);

    const summary = report?.summary || {
        total_pemasukan: 0,
        total_pengeluaran: 0,
        selisih: 0,
        total_transaksi: 0,
    };

    const breakdown = report?.by_category || [];
    const monthlyTrend = report?.monthly_trend || [];

    return (
        <Layout>
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
                <h1 className="text-2xl font-black tracking-tight text-[#141414]">
                    Financial Reports
                </h1>
                <p className="text-xs text-neutral-600">
                    Analyze income, expenses, and monthly cash flow trends
                </p>
                </div>
            </div>

            <TransactionFilter
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(INITIAL_FILTERS)}
            wallets={wallets}
            categories={categories}
            />

            {error && <Alert type="error" message={error} onClose={() => setError('')} />}

            {loading ? (
            <Loading text="Calculating report..." />
            ) : (
            <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="hm-card rounded-2xl p-4">
                    <span className="text-[11px] font-black uppercase tracking-wider text-neutral-600">
                    Total Income
                    </span>
                    <p className="text-xl font-black text-emerald-700 mt-1">
                    +{formatRupiah(summary.total_pemasukan)}
                    </p>
                </div>
                <div className="hm-card rounded-2xl p-4">
                    <span className="text-[11px] font-black uppercase tracking-wider text-neutral-600">
                    Total Expense
                    </span>
                    <p className="text-xl font-black text-rose-700 mt-1">
                    -{formatRupiah(summary.total_pengeluaran)}
                    </p>
                </div>
                <div className="hm-card rounded-2xl !bg-[#141414] text-[#F4F1EA] p-4">
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                    Net Cash Flow ({summary.total_transaksi} tx)
                    </span>
                    <p
                    className={`text-xl font-black mt-1 ${
                        summary.selisih >= 0 ? 'text-white' : 'text-rose-400'
                    }`}
                    >
                    {formatRupiah(summary.selisih)}
                    </p>
                </div>
            </div>

                <MonthlyChart data={monthlyTrend} />

                <div className="hm-card rounded-2xl p-5 sm:p-6">
                <div className="flex items-center gap-2.5 pb-4 mb-4 border-b-2 border-[#141414]">
                    <span className="px-2.5 py-1 rounded-md bg-[#141414] text-amber-400 text-[11px] font-black uppercase tracking-wider -skew-x-6">
                    BREAKDOWN
                    </span>
                    <h2 className="text-base font-black text-[#141414]">
                    Category Breakdown
                    </h2>
                </div>

                {breakdown.length === 0 ? (
                    <p className="text-sm text-neutral-600 py-8 text-center rounded-xl border-2 border-dashed border-neutral-400 bg-[#F4F1EA]/60">
                    No category breakdown available for this filter.
                    </p>
                ) : (
                    <div className="divide-y-2 divide-neutral-200">
                    {breakdown.map((item) => {
                        const isIncome = item.tipe === 'pemasukan';
                        return (
                        <div
                            key={`${item.category_id}-${item.tipe}`}
                            className="py-3.5 flex items-center justify-between gap-3"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                            <CategoryIcon icon={item.ikon} />
                            <div className="min-w-0">
                                <p className="text-sm font-extrabold text-[#141414] truncate">
                                {item.nama}
                                </p>
                                <p className="text-xs text-neutral-600">
                                {item.jumlah_transaksi} transactions • {isIncome ? 'Income' : 'Expense'}
                                </p>
                            </div>
                            </div>

                            <span
                            className={`text-sm font-black whitespace-nowrap ${
                                isIncome ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                            >
                            {isIncome ? '+' : '-'}
                            {formatRupiah(item.total)}
                            </span>
                        </div>
                        );
                    })}
                    </div>
                )}
                </div>
            </>
            )}
        </div>
        </Layout>
    );
}