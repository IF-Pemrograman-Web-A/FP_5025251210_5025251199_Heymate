import { useEffect, useState } from 'react';
import Layout from '../components/layout/Layout';
import SummaryCards from '../components/dashboard/SummaryCards';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import Loading from '../components/common/Loading';
import Alert from '../components/common/Alert';
import { getReports } from '../services/reports';
import { apiRequest } from '../services/api';

/**
 * Author : Aqsan
 * Halaman dashboard utama (ringkasan saldo dan daftar transaksi terbaru).
 * status : dipanggil oleh App.jsx (route /).
 */

export default function Home() {
    const [summary, setSummary] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        async function loadDashboard() {
        setLoading(true);
        setError('');

        try {
            const reportData = await getReports();
            if (active) {
            setSummary(reportData.summary);
            }

            const txData = await apiRequest('/transactions.php').catch(() => []);
            if (active) {
            const list = Array.isArray(txData) ? txData : txData?.transactions || [];
            setTransactions(list);
            }
        } catch (err) {
            if (active) {
            setError(err.message || 'Failed to load dashboard summary.');
            }
        } finally {
            if (active) {
            setLoading(false);
            }
        }
        }

        loadDashboard();
        return () => {
        active = false;
        };
    }, []);

    return (
        <Layout>
        {error && (
            <div className="mb-5">
            <Alert type="error" message={error} onClose={() => setError('')} />
            </div>
        )}

        {loading ? (
            <Loading text="Loading financial summary..." />
        ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5">
                <SummaryCards summary={summary} />
            </div>
            <div className="lg:col-span-7">
                <RecentTransactions transactions={transactions} />
            </div>
            </div>
        )}
        </Layout>
    );
}