import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { createWallet, updateWallet } from '../../services/master';

const JENIS = [
    { value: 'tunai', label: 'Cash (Tunai)' },
    { value: 'bank', label: 'Bank' },
    { value: 'ewallet', label: 'E-Money' },
];

const FORM_AWAL = { nama: '', jenis: 'tunai', saldo_awal: '' };

export default function WalletForm({ isOpen, onClose, onSaved, initialData = null }) {
    const isEdit = Boolean(initialData);
    const [form, setForm] = useState(FORM_AWAL);
    const [errors, setErrors] = useState({});
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setForm({
                    nama: initialData.nama || '',
                    jenis: initialData.jenis || 'tunai',
                    saldo_awal:
                        initialData.saldo_awal != null
                            ? String(Math.round(Number(initialData.saldo_awal)))
                            : '0',
                });
            } else {
                setForm(FORM_AWAL);
            }
            setErrors({});
            setError('');
        }
    }, [isOpen, initialData]);

    const ubah = (key, value) => {
        setForm((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

    const tutup = () => {
        if (saving) return;
        setForm(FORM_AWAL);
        setErrors({});
        setError('');
        onClose();
    };

    const simpan = async (event) => {
        event.preventDefault();
        const e = {};
        const nama = form.nama.trim();
        if (!nama) e.nama = 'Wallet name is required';
        else if (nama.length > 50) e.nama = 'Wallet name is limited to 50 characters';
        // saldo awal boleh kosong (dianggap 0) dan boleh negatif
        if (form.saldo_awal !== '' && !Number.isInteger(Number(form.saldo_awal))) {
            e.saldo_awal = 'Starting balance must be a whole number';
        }
        setErrors(e);
        if (Object.keys(e).length > 0) return;

        setSaving(true);
        setError('');
        try {
            const payload = {
                nama,
                jenis: form.jenis,
                saldo_awal: form.saldo_awal === '' ? 0 : Number(form.saldo_awal),
            };
            if (isEdit) {
                await updateWallet(initialData.id, payload);
            } else {
                await createWallet(payload);
            }
            setForm(FORM_AWAL);
            onSaved?.(isEdit);
            onClose();
        } catch (err) {
            setErrors(err.errors || {});
            setError(err.message || `Failed to ${isEdit ? 'update' : 'save'} wallet.`);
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
        <Modal isOpen={isOpen} onClose={tutup} title={isEdit ? 'Edit Wallet' : 'Add Wallet'}>
            <form onSubmit={simpan} className="space-y-4">
                {error && <Alert type="error" message={error} onClose={() => setError('')} />}

                <div>
                    <label htmlFor="wallet-nama" className={labelClass}>Wallet Name</label>
                    <input
                        id="wallet-nama"
                        type="text"
                        maxLength={50}
                        placeholder="BNI, GoPay, Dompet Saku"
                        value={form.nama}
                        onChange={(e) => ubah('nama', e.target.value)}
                        className={inputClass}
                    />
                    {errorText('nama')}
                </div>

                <div>
                    <span className={labelClass}>Type</span>
                    <div className="grid grid-cols-3 gap-2">
                        {JENIS.map((j) => {
                            const aktif = form.jenis === j.value;
                            return (
                                <button
                                    key={j.value}
                                    type="button"
                                    onClick={() => ubah('jenis', j.value)}
                                    className={`rounded-xl border-2 border-[#141414] px-3 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                                        aktif
                                            ? 'bg-amber-400 shadow-[3px_3px_0px_#141414] -translate-y-0.5'
                                            : 'bg-[#FFFDF9] hover:bg-amber-50'
                                    }`}
                                >
                                    {j.label}
                                </button>
                            );
                        })}
                    </div>
                    {errorText('jenis')}
                </div>

                <div>
                    <label htmlFor="wallet-saldo" className={labelClass}>Starting Balance (Rp)</label>
                    <input
                        id="wallet-saldo"
                        type="number"
                        inputMode="numeric"
                        step="1"
                        placeholder="0"
                        value={form.saldo_awal}
                        onChange={(e) => ubah('saldo_awal', e.target.value)}
                        className={inputClass}
                    />
                    {errorText('saldo_awal')}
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