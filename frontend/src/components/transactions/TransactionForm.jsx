import { useEffect, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './categoryPresets';
import { getCategories, createCategory } from '../../services/master';
import { createTransaction, updateTransaction } from '../../services/transactions';

const MAX_FOTO = 2 * 1024 * 1024;

function hariIni() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function getPresets(tipe) {
    return tipe === 'pemasukan' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

function formAwal(tipe = 'pengeluaran') {
    const presets = getPresets(tipe);
    return {
        tipe,
        kategori: presets[0].nama,
        nominal: '',
        wallet_id: '',
        tanggal: hariIni(),
        catatan: '',
        foto: null,
    };
}

function formDariData(tx) {
    const tipe = tx.tipe === 'pemasukan' ? 'pemasukan' : 'pengeluaran';
    const presets = getPresets(tipe);
    const cocok = presets.find((p) => p.nama.toLowerCase() === (tx.kategori || '').toLowerCase());
    return {
        tipe,
        kategori: cocok ? cocok.nama : presets[0].nama,
        nominal: tx.nominal != null ? String(Math.round(Number(tx.nominal))) : '',
        wallet_id: tx.wallet_id != null ? String(tx.wallet_id) : '',
        tanggal: tx.tanggal || hariIni(),
        catatan: tx.catatan || '',
        foto: null,
    };
}

async function pastikanKategori(preset, tipe) {
    const cari = (list) =>
        list.find(
            (c) => c.tipe === tipe && c.nama.toLowerCase() === preset.nama.toLowerCase()
        );

    const ada = cari(await getCategories(tipe));
    if (ada) return ada.id;

    try {
        const baru = await createCategory({ nama: preset.nama, ikon: preset.ikon, tipe });
        return baru.id;
    } catch (err) {
        const lagi = cari(await getCategories(tipe));
        if (lagi) return lagi.id;
        throw err;
    }
}

export default function TransactionForm({ isOpen, onClose, onSaved, wallets = [], initialData = null }) {
    const isEdit = Boolean(initialData);
    const [form, setForm] = useState(() => (initialData ? formDariData(initialData) : formAwal('pengeluaran')));
    const [errors, setErrors] = useState({});
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setForm(initialData ? formDariData(initialData) : formAwal('pengeluaran'));
            setErrors({});
            setError('');
        }
    }, [isOpen, initialData]);

    const isIncome = form.tipe === 'pemasukan';
    const activeCategories = getPresets(form.tipe);

    const ubah = (key, value) => {
        setForm((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

    const gantiTipe = (tipeBaru) => {
        if (tipeBaru === form.tipe) return;
        const presets = getPresets(tipeBaru);
        setForm((prev) => ({
            ...prev,
            tipe: tipeBaru,
            kategori: presets[0].nama,
        }));
        setErrors((prev) => ({ ...prev, nominal: undefined, wallet_id: undefined }));
    };

    const tutup = () => {
        if (saving) return;
        setForm(formAwal('pengeluaran'));
        setErrors({});
        setError('');
        onClose();
    };

    const validasi = () => {
        const e = {};
        const nominal = Number(form.nominal);
        if (!form.nominal || !Number.isInteger(nominal) || nominal <= 0) {
            e.nominal = `${isIncome ? 'Inflow' : 'Outflow'} must be a whole number greater than 0`;
        }
        if (!form.wallet_id) {
            e.wallet_id = isIncome
                ? 'Choose which wallet receives the money'
                : 'Choose where the money came from';
        }
        if (!form.tanggal) e.tanggal = 'Date is required';
        if (form.catatan.length > 255) e.catatan = 'Note is limited to 255 characters';
        if (form.foto) {
            if (!['image/jpeg', 'image/jpg'].includes(form.foto.type)) e.foto = 'Photo must be a JPG';
            else if (form.foto.size > MAX_FOTO) e.foto = 'Photo is limited to 2 MB';
        }
        return e;
    };

    const simpan = async (event) => {
        event.preventDefault();
        const e = validasi();
        setErrors(e);
        if (Object.keys(e).length > 0) return;

        setSaving(true);
        setError('');
        try {
            const preset = activeCategories.find((c) => c.nama === form.kategori);
            const categoryId = await pastikanKategori(preset, form.tipe);
            const payload = {
                nominal: Number(form.nominal),
                tanggal: form.tanggal,
                wallet_id: form.wallet_id,
                category_id: categoryId,
                catatan: form.catatan.trim(),
                foto: form.foto,
            };

            if (isEdit) {
                await updateTransaction(initialData.id, payload);
            } else {
                await createTransaction(payload);
            }

            setForm(formAwal('pengeluaran'));
            onSaved?.(isEdit);
            onClose();
        } catch (err) {
            setError(err.message || `Failed to ${isEdit ? 'update' : 'save'} transaction.`);
        } finally {
            setSaving(false);
        }
    };

    const inputClass =
        'w-full rounded-lg border-2 border-[#141414] bg-white px-3 py-2 text-sm font-medium text-[#141414] focus:bg-amber-50 focus:outline-none';
    const labelClass =
        'block text-[11px] font-extrabold uppercase tracking-wider text-neutral-700 mb-1';
    const errorText = (key) =>
        errors[key] ? <p className="mt-1 text-xs font-semibold text-rose-700">{errors[key]}</p> : null;

    return (
        <Modal isOpen={isOpen} onClose={tutup} title={isEdit ? 'Edit Transaction' : 'Add Transaction'}>
            <form onSubmit={simpan} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                {error && <Alert type="error" message={error} onClose={() => setError('')} />}

                {/* Toggle Expense / Income */}
                <div>
                    <span className={labelClass}>Type</span>
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => gantiTipe('pengeluaran')}
                            className={`rounded-xl border-2 border-[#141414] px-3 py-2 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                                !isIncome
                                    ? 'bg-rose-400 text-[#141414] shadow-[3px_3px_0px_#141414] -translate-y-0.5'
                                    : 'bg-[#FFFDF9] text-neutral-700 hover:bg-rose-50'
                            }`}
                        >
                            Expense
                        </button>
                        <button
                            type="button"
                            onClick={() => gantiTipe('pemasukan')}
                            className={`rounded-xl border-2 border-[#141414] px-3 py-2 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                                isIncome
                                    ? 'bg-emerald-400 text-[#141414] shadow-[3px_3px_0px_#141414] -translate-y-0.5'
                                    : 'bg-[#FFFDF9] text-neutral-700 hover:bg-emerald-50'
                            }`}
                        >
                            Income
                        </button>
                    </div>
                </div>

                <div>
                    <span className={labelClass}>Category</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {activeCategories.map((c) => {
                            const aktif = form.kategori === c.nama;
                            return (
                                <button
                                    key={c.nama}
                                    type="button"
                                    onClick={() => ubah('kategori', c.nama)}
                                    className={`flex items-center gap-2 rounded-xl border-2 border-[#141414] px-3 py-2 text-left text-xs font-extrabold transition-all cursor-pointer ${
                                        aktif
                                            ? 'bg-amber-400 shadow-[3px_3px_0px_#141414] -translate-y-0.5'
                                            : 'bg-[#FFFDF9] hover:bg-amber-50'
                                    }`}
                                >
                                    <span className="text-base">{c.ikon}</span>
                                    <span>{c.nama}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div>
                    <label htmlFor="tx-nominal" className={labelClass}>
                        {isIncome ? 'Inflow (Rp)' : 'Outflow (Rp)'}
                    </label>
                    <input
                        id="tx-nominal"
                        type="number"
                        inputMode="numeric"
                        min="1"
                        step="1"
                        placeholder={isIncome ? '500000' : '25000'}
                        value={form.nominal}
                        onChange={(e) => ubah('nominal', e.target.value)}
                        className={inputClass}
                    />
                    {errorText('nominal')}
                </div>

                <div>
                    <label htmlFor="tx-wallet" className={labelClass}>
                        {isIncome ? 'Destination Wallet (Tujuan Uang)' : 'Source of Funds (Asal Uang)'}
                    </label>
                    <select
                        id="tx-wallet"
                        value={form.wallet_id}
                        onChange={(e) => ubah('wallet_id', e.target.value)}
                        className={inputClass}
                    >
                        <option value="">Choose a wallet</option>
                        {wallets.map((w) => (
                            <option key={w.id} value={w.id}>
                                {w.nama}
                            </option>
                        ))}
                    </select>
                    {wallets.length === 0 && (
                        <p className="mt-1 text-xs text-neutral-600">
                            No wallet yet. Add a wallet first on the Wallet page.
                        </p>
                    )}
                    {errorText('wallet_id')}
                </div>

                <div>
                    <label htmlFor="tx-tanggal" className={labelClass}>Date</label>
                    <input
                        id="tx-tanggal"
                        type="date"
                        value={form.tanggal}
                        onChange={(e) => ubah('tanggal', e.target.value)}
                        className={inputClass}
                    />
                    {errorText('tanggal')}
                </div>

                <div>
                    <label htmlFor="tx-catatan" className={labelClass}>Note (optional)</label>
                    <textarea
                        id="tx-catatan"
                        rows={2}
                        maxLength={255}
                        placeholder={isIncome ? 'Freelance design fee' : 'Lunch at the canteen'}
                        value={form.catatan}
                        onChange={(e) => ubah('catatan', e.target.value)}
                        className={inputClass}
                    />
                    {errorText('catatan')}
                </div>

                <div>
                    <span className={labelClass}>
                        {isEdit ? 'Replace Receipt Photo (optional, JPG max 2 MB)' : 'Receipt Photo (optional, JPG max 2 MB)'}
                    </span>
                    <label className="flex items-center gap-2 rounded-lg border-2 border-dashed border-[#141414] bg-[#F4F1EA]/70 px-3 py-2.5 text-xs font-bold cursor-pointer hover:bg-amber-50">
                        <ImagePlus className="w-4 h-4 shrink-0" />
                        <span className="truncate">{form.foto ? form.foto.name : 'Choose a photo'}</span>
                        <input
                            type="file"
                            accept="image/jpeg"
                            className="hidden"
                            onChange={(e) => ubah('foto', e.target.files?.[0] || null)}
                        />
                    </label>
                    {errorText('foto')}
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t-2 border-[#141414]">
                    <Button variant="secondary" onClick={tutup} disabled={saving}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={saving}>
                        {saving ? 'Saving...' : isEdit ? 'Update' : 'Save'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}