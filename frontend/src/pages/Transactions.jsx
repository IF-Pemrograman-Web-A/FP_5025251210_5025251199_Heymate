import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Loading from '../components/common/Loading';
import Alert from '../components/common/Alert';
import TransactionList from '../components/transactions/TransactionList';
import TransactionForm from '../components/transactions/TransactionForm';
import CategoryFilter from '../components/transactions/CategoryFilter';
import { getAllTransactions } from '../services/transactions';
import { getCategories, getWallets } from '../services/master';

export default function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [wallets, setWallets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingTx, setEditingTx] = useState(null);
    const [success, setSuccess] = useState('');
    const [formOpen, setFormOpen] = useState(false);

    const [reloadKey, setReloadKey] = useState(0);
    const [categories, setCategories] = useState([]);
    const [categoryId, setCategoryId] = useState('');

    useEffect(() => {
        let active = true;

        async function muat() {
        setLoading(true);
        setError('');
        try {
            const [txList, walletList, categoryList] = await Promise.all([
            getAllTransactions({ category_id: categoryId }),
            getWallets().catch(() => []),
            getCategories().catch(() => []),
            ]);
            if (!active) return;
            setTransactions(txList);
            setWallets(walletList);
            setCategories(categoryList);
        } catch (err) {
            if (active) setError(err.message || 'Failed to load transactions.');
        } finally {
            if (active) setLoading(false);
        }
        }

        muat();
        return () => {
        active = false;
        };
    }, [reloadKey, categoryId]);

    return (
        <Layout rightAction={<span />}>
        <div className="space-y-6 pb-24">
            <div>
            <h1 className="text-2xl font-black tracking-tight text-[#141414]">Transactions</h1>
            <p className="text-xs text-neutral-600">
                Tap a transaction to see its note, receipt photo, and full data
            </p>
            </div>

            {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}
            {error && <Alert type="error" message={error} onClose={() => setError('')} />}

            {categories.length > 0 && (
            <CategoryFilter categories={categories} value={categoryId} onChange={setCategoryId} />
            )}

            {loading ? (
            <Loading text="Loading transactions..." />
            ) : (
            <TransactionList
                transactions={transactions}
                filtered={categoryId !== ''}
                onDeleted={() => {
                    setSuccess('Transaction deleted.');
                    setReloadKey((k) => k + 1);
                }}
                onEdit={(tx) => {
                    setEditingTx(tx);
                    setFormOpen(true);
                }}
            />
            )}
        </div>

        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30">
            <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="hm-btn-press inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-400 border-2 border-[#141414] shadow-[4px_4px_0px_#141414] text-[#141414] font-extrabold text-sm uppercase tracking-wider cursor-pointer"
            >
            <Plus className="w-5 h-5 stroke-[2.75]" />
            <span>Add Transaction</span>
            </button>
        </div>

        <TransactionForm
            isOpen={formOpen}
            initialData={editingTx}
            onClose={() => {
                setFormOpen(false);
                setEditingTx(null);
            }}
            onSaved={(isEdit) => {
                setSuccess(isEdit ? 'Transaction updated.' : 'Transaction added.');
                setEditingTx(null);
                setReloadKey((k) => k + 1);
            }}
            wallets={wallets}
        />
        </Layout>
    );
}
