import { useState } from 'react';
import { ChevronRight, ChevronDown, ReceiptText, ImageOff, Trash2, Pencil } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Alert from '../common/Alert';
import CategoryIcon from '../common/CategoryIcon';
import { formatRupiah } from '../dashboard/SummaryCards';
import { deleteTransaction } from '../../services/transactions';

function formatTanggal(tanggal) {
    if (!tanggal) return '-';
    const d = new Date(`${tanggal}T00:00:00`);
    if (Number.isNaN(d.getTime())) return tanggal;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function DetailRow({ label, children }) {
    return (
        <div className="flex items-start justify-between gap-3 py-2 border-b border-dashed border-neutral-300 last:border-b-0">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-neutral-600 shrink-0">
            {label}
        </span>
        <span className="text-sm font-bold text-right break-words min-w-0">{children}</span>
        </div>
    );
}

function TransactionDetail({ tx, onClose, onDeleted, onEdit }) {
    const [showJson, setShowJson] = useState(false);
    const [fotoGagal, setFotoGagal] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    if (!tx) return null;
    const isIncome = tx.tipe === 'pemasukan';

    const handleDelete = async () => {
        const yakin = window.confirm(
            `Delete this ${isIncome ? 'income' : 'expense'} (${tx.kategori || 'Uncategorized'} - ${formatRupiah(tx.nominal)})?`
        );
        if (!yakin) return;

        setDeleting(true);
        setDeleteError('');
        try {
            await deleteTransaction(tx.id);
            onClose();
            onDeleted?.();
        } catch (err) {
            setDeleteError(err.message || 'Failed to delete transaction.');
            setDeleting(false);
        }
    };

    return (
        <Modal isOpen={Boolean(tx)} onClose={deleting ? () => {} : onClose} title="Transaction Detail">
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
            {deleteError && (
                <Alert type="error" message={deleteError} onClose={() => setDeleteError('')} />
            )}

            <div className="flex items-center gap-3">
            <CategoryIcon icon={tx.ikon} className="w-11 h-11 text-xl" />
            <div className="min-w-0">
                <p className="font-black text-base truncate">{tx.kategori || 'Uncategorized'}</p>
                <p className={`font-black text-lg ${isIncome ? 'text-emerald-700' : 'text-rose-700'}`}>
                {isIncome ? '+' : '-'}
                {formatRupiah(tx.nominal)}
                </p>
            </div>
            </div>

            <div className="hm-card-sm rounded-xl px-4 py-1">
            <DetailRow label={isIncome ? 'Inflow' : 'Outflow'}>{formatRupiah(tx.nominal)}</DetailRow>
            <DetailRow label={isIncome ? 'Destination Wallet' : 'Source of Funds'}>{tx.dompet || '-'}</DetailRow>
            <DetailRow label="Date">{formatTanggal(tx.tanggal)}</DetailRow>
            <DetailRow label="Note">{tx.catatan || <span className="text-neutral-500 font-medium">No note</span>}</DetailRow>
            </div>

            <div>
            <span className="block text-[11px] font-extrabold uppercase tracking-wider text-neutral-700 mb-1.5">
                Receipt Photo
            </span>
            {tx.foto_url && !fotoGagal ? (
                <img
                src={tx.foto_url}
                alt={`Receipt for ${tx.kategori || 'transaction'}`}
                onError={() => setFotoGagal(true)}
                className="w-full max-h-80 object-contain rounded-xl border-2 border-[#141414] bg-white"
                />
            ) : (
                <div className="flex items-center gap-2 rounded-xl border-2 border-dashed border-neutral-400 bg-[#F4F1EA]/70 px-4 py-5 text-xs font-semibold text-neutral-600">
                <ImageOff className="w-4 h-4" />
                {tx.foto_url ? 'Photo could not be loaded' : 'No photo attached'}
                </div>
            )}
            </div>

            <div>
            <button
                type="button"
                onClick={() => setShowJson((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider px-3 py-1.5 rounded-lg bg-amber-300 border border-[#141414] hover:bg-amber-400 transition-colors cursor-pointer"
            >
                {showJson ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                Raw Data (JSON)
            </button>
            {showJson && (
                <pre className="mt-2 max-h-56 overflow-auto rounded-xl bg-[#141414] text-amber-300 p-3 text-[11px] leading-relaxed">
                {JSON.stringify(tx, null, 2)}
                </pre>
            )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t-2 border-[#141414]">
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={handleDelete}
                        disabled={deleting}
                        className="!bg-rose-400 hover:!bg-rose-500 !text-[#141414]"
                    >
                        <Trash2 className="w-4 h-4" />
                        {deleting ? 'Deleting...' : 'Delete'}
                    </Button>
                    {onEdit && (
                        <Button
                            type="button"
                            onClick={() => {
                                onClose();
                                onEdit(tx);
                            }}
                            disabled={deleting}
                        >
                            <Pencil className="w-4 h-4" />
                            Edit
                        </Button>
                    )}
                </div>
                <Button type="button" variant="secondary" onClick={onClose} disabled={deleting}>
                    Close
                </Button>
            </div>
        </div>
        </Modal>
    );
}

export default function TransactionList({ transactions = [], filtered = false, onDeleted, onEdit }) {
    const [selected, setSelected] = useState(null);

    if (transactions.length === 0) {
        return (
        <div className="hm-card rounded-2xl flex flex-col items-center justify-center py-14 px-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-300 border-2 border-[#141414] shadow-[3px_3px_0px_#141414] flex items-center justify-center mb-3">
            <ReceiptText className="w-6 h-6 text-[#141414]" />
            </div>
            <p className="font-extrabold text-sm text-[#141414]">
            {filtered ? 'No transactions in this category' : 'No transactions yet'}
            </p>
            <p className="text-xs text-neutral-600 mt-1 max-w-xs">
            {filtered ? (
                'Choose another category or All to see every transaction.'
            ) : (
                <>
                Record your first transaction with the <span className="font-bold">Add Transaction</span> button below.
                </>
            )}
            </p>
        </div>
        );
    }

    return (
        <>
        <div className="hm-card rounded-2xl p-4 sm:p-5">
            <div className="hidden sm:grid grid-cols-[1.4fr_1fr_1fr_auto] gap-3 px-4 pb-3 mb-3 border-b-2 border-[#141414] text-[11px] font-black uppercase tracking-wider text-neutral-600">
            <span>Category</span>
            <span className="text-right">Amount</span>
            <span>Wallet</span>
            <span className="w-4" />
            </div>

            <div className="space-y-2.5">
            {transactions.map((tx) => {
                const isIncome = tx.tipe === 'pemasukan';
                return (
                <button
                    key={tx.id}
                    type="button"
                    onClick={() => setSelected(tx)}
                    className="hm-card-sm w-full rounded-xl px-4 py-3 grid grid-cols-[1fr_auto] sm:grid-cols-[1.4fr_1fr_1fr_auto] items-center gap-3 text-left hover:bg-amber-50/70 transition-colors cursor-pointer"
                >
                    <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon icon={tx.ikon} />
                    <div className="min-w-0">
                        <p className="font-extrabold text-sm truncate">{tx.kategori || 'Uncategorized'}</p>
                        <p className="text-[11px] font-medium text-neutral-500">
                        {formatTanggal(tx.tanggal)}
                        <span className="sm:hidden"> • {tx.dompet || '-'}</span>
                        </p>
                    </div>
                    </div>

                    <span
                    className={`hidden sm:block text-right font-black text-sm ${
                        isIncome ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                    >
                    {isIncome ? '+' : '-'}
                    {formatRupiah(tx.nominal)}
                    </span>

                    <span className="hidden sm:block text-sm font-bold truncate">{tx.dompet || '-'}</span>

                    <span className="flex items-center gap-2">
                    <span
                        className={`sm:hidden font-black text-sm ${
                        isIncome ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                    >
                        {isIncome ? '+' : '-'}
                        {formatRupiah(tx.nominal)}
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                    </span>
                </button>
                );
            })}
            </div>
        </div>

        {selected && (
            <TransactionDetail
                key={selected.id}
                tx={selected}
                onClose={() => setSelected(null)}
                onDeleted={onDeleted}
                onEdit={onEdit}
            />
        )}
        </>
    );
}