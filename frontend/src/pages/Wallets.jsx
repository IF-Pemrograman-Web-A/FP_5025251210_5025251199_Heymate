import { useEffect, useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Plus, Wallet, WalletCards } from 'lucide-react';
import Layout from '../components/layout/Layout';
import Loading from '../components/common/Loading';
import Alert from '../components/common/Alert';
import WalletCard, { StatBubble } from '../components/wallets/WalletCard';
import WalletForm from '../components/wallets/WalletForm';
import { formatRupiah } from '../components/dashboard/SummaryCards';
import { getWallets, deleteWallet } from '../services/master';
import { getAllTransactions } from '../services/transactions';

/**
 * Inflow dan outflow per dompet dihitung dari daftar transaksi
 * (tipe kategori pemasukan / pengeluaran). Total diambil dari saldo
 * yang dihitung backend: saldo_awal + pemasukan - pengeluaran.
 */
function hitungArus(transactions) {
    const arus = {};
    transactions.forEach((tx) => {
        const key = tx.wallet_id;
        if (!arus[key]) arus[key] = { inflow: 0, outflow: 0 };
        if (tx.tipe === 'pemasukan') arus[key].inflow += Number(tx.nominal) || 0;
        else arus[key].outflow += Number(tx.nominal) || 0;
    });
    return arus;
}

export default function Wallets() {
    const [wallets, setWallets] = useState([]);
    const [transactions, setTransactions] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [deletingId, setDeletingId] = useState(null);
    const [editingWallet, setEditingWallet] = useState(null);

    useEffect(() => {
        let active = true;

        async function muat() {
        setLoading(true);
        setError('');
        try {
            const [walletList, txList] = await Promise.all([
            getWallets(),
            getAllTransactions().catch(() => null),
            ]);
            if (!active) return;
            setWallets(walletList);
            setTransactions(txList);
            if (txList === null) {
            setError('Inflow and outflow could not be loaded because transactions failed to load.');
            }
        } catch (err) {
            if (active) setError(err.message || 'Failed to load wallets.');
        } finally {
            if (active) setLoading(false);
        }
        }

        muat();
        return () => {
        active = false;
        };
    }, [reloadKey]);

        const handleDelete = async (wallet) => {
        const yakin = window.confirm(`Delete wallet "${wallet.nama}"?`);
        if (!yakin) return;

        setDeletingId(wallet.id);
        setError('');
        setSuccess('');
        try {
            await deleteWallet(wallet.id);
            setSuccess(`Wallet "${wallet.nama}" deleted.`);
            setReloadKey((k) => k + 1);
        } catch (err) {
            setError(err.message || 'Failed to delete wallet.');
        } finally {
            setDeletingId(null);
        }
    };

    const arus = useMemo(() => (transactions ? hitungArus(transactions) : null), [transactions]);

    const ringkasan = useMemo(() => {
        const total = wallets.reduce((sum, w) => sum + (Number(w.saldo) || 0), 0);
        if (!arus) return { inflow: null, outflow: null, total };
        const ids = new Set(wallets.map((w) => w.id));
        let inflow = 0;
        let outflow = 0;
        Object.entries(arus).forEach(([id, a]) => {
        if (ids.has(Number(id))) {
            inflow += a.inflow;
            outflow += a.outflow;
        }
        });
        return { inflow, outflow, total };
    }, [wallets, arus]);

    return (
        <Layout
        rightAction={
            <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="hm-btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 border-2 border-[#141414] shadow-[3px_3px_0px_#141414] text-[#141414] font-extrabold text-xs uppercase tracking-wider cursor-pointer"
            >
            <Plus className="w-4 h-4 stroke-[2.75]" />
            <span>Add Wallet</span>
            </button>
        }
        >
        <div className="space-y-6">
            <div>
            <h1 className="text-2xl font-black tracking-tight text-[#141414]">Wallets</h1>
            <p className="text-xs text-neutral-600">Money in, money out, and the balance of each wallet</p>
            </div>

            {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}
            {error && <Alert type="error" message={error} onClose={() => setError('')} />}

            {loading ? (
            <Loading text="Loading wallets..." />
            ) : wallets.length === 0 ? (
            <div className="hm-card rounded-2xl flex flex-col items-center justify-center py-14 px-6 text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-300 border-2 border-[#141414] shadow-[3px_3px_0px_#141414] flex items-center justify-center mb-3">
                <WalletCards className="w-6 h-6 text-[#141414]" />
                </div>
                <p className="font-extrabold text-sm text-[#141414]">No wallets yet</p>
                <p className="text-xs text-neutral-600 mt-1 max-w-xs">
                Add your first wallet with the <span className="font-bold">Add Wallet</span> button at the top right.
                </p>
            </div>
            ) : (
            <>
                <div className="hm-card rounded-2xl p-5">
                <div className="flex items-center gap-2.5 pb-3 mb-4 border-b-2 border-[#141414]">
                    <span className="px-2.5 py-1 rounded-md bg-[#141414] text-amber-400 text-[11px] font-black uppercase tracking-wider -skew-x-6">
                    ALL
                    </span>
                    <h2 className="text-base font-black tracking-tight">All Wallets</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <StatBubble
                    label="Inflow"
                    tone="inflow"
                    Icon={ArrowDownLeft}
                    value={ringkasan.inflow == null ? '-' : `+${formatRupiah(ringkasan.inflow)}`}
                    />
                    <StatBubble
                    label="Outflow"
                    tone="outflow"
                    Icon={ArrowUpRight}
                    value={ringkasan.outflow == null ? '-' : `-${formatRupiah(ringkasan.outflow)}`}
                    />
                    <StatBubble
                    label="Total"
                    tone={ringkasan.total < 0 ? 'outflow' : 'dark'}
                    Icon={Wallet}
                    value={formatRupiah(ringkasan.total)}
                    />
                </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {wallets.map((w) => (
                <WalletCard
                    key={w.id}
                    wallet={w}
                    inflow={arus ? arus[w.id]?.inflow ?? 0 : null}
                    outflow={arus ? arus[w.id]?.outflow ?? 0 : null}
                    onEdit={(wallet) => {
                        setEditingWallet(wallet);
                        setFormOpen(true);
                    }}
                    onDelete={handleDelete}
                    deleting={deletingId === w.id}
                />
                ))}
                </div>
            </>
            )}
        </div>

        <WalletForm
            isOpen={formOpen}
            initialData={editingWallet}
            onClose={() => {
                setFormOpen(false);
                setEditingWallet(null);
            }}
            onSaved={(isEdit) => {
                setSuccess(isEdit ? 'Wallet updated.' : 'Wallet saved.');
                setEditingWallet(null);
                setReloadKey((k) => k + 1);
            }}
        />
        </Layout>
    );
}
