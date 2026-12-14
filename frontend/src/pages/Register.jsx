import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthCard, { authInputClass, authLabelClass } from '../components/auth/AuthCard';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { register } from '../services/auth';

export default function Register() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ username: '', password: '', konfirmasi: '' });
    const [errors, setErrors] = useState({});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const ubah = (key, value) => {
        setForm((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

    // aturan yang sama dengan auth.php, supaya pesan muncul sebelum dikirim
    const validasi = () => {
        const e = {};
        if (!/^[a-zA-Z0-9._]{3,50}$/.test(form.username.trim())) {
        e.username = 'Username 3-50 karakter, hanya huruf, angka, titik, garis bawah';
        }
        if (form.password.length < 8) e.password = 'Password minimal 8 karakter';
        if (form.password !== form.konfirmasi) e.konfirmasi = 'Konfirmasi password tidak sama';
        return e;
    };

    const daftar = async (event) => {
        event.preventDefault();
        const e = validasi();
        setErrors(e);
        if (Object.keys(e).length > 0) return;

        setLoading(true);
        setError('');
        try {
        // backend langsung membuat sesi setelah mendaftar
        await register(form.username.trim(), form.password, form.konfirmasi);
        navigate('/', { replace: true });
        } catch (err) {
        setErrors(err.errors || {});
        setError(err.message || 'Pendaftaran gagal.');
        } finally {
        setLoading(false);
        }
    };

    const errorText = (key) =>
        errors[key] ? <p className="mt-1 text-xs font-semibold text-rose-700">{errors[key]}</p> : null;

    return (
        <AuthCard
        title="Daftar"
        footer={
            <p className="text-xs text-neutral-600">
            Sudah Punya Akun ?{' '}
            <Link to="/login" className="font-extrabold text-[#141414] underline underline-offset-2 hover:text-amber-700">
                Login
            </Link>
            </p>
        }
        >
        <form onSubmit={daftar} className="space-y-4">
            {error && <Alert type="error" message={error} onClose={() => setError('')} />}

            <div>
            <label htmlFor="reg-username" className={authLabelClass}>Username</label>
            <input
                id="reg-username"
                type="text"
                autoComplete="username"
                value={form.username}
                onChange={(e) => ubah('username', e.target.value)}
                className={authInputClass}
            />
            {errorText('username')}
            </div>

            <div>
            <label htmlFor="reg-password" className={authLabelClass}>Password</label>
            <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => ubah('password', e.target.value)}
                className={authInputClass}
            />
            {errorText('password')}
            </div>

            <div>
            <label htmlFor="reg-konfirmasi" className={authLabelClass}>Konfirmasi Password</label>
            <input
                id="reg-konfirmasi"
                type="password"
                autoComplete="new-password"
                value={form.konfirmasi}
                onChange={(e) => ubah('konfirmasi', e.target.value)}
                className={authInputClass}
            />
            {errorText('konfirmasi')}
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Memproses...' : 'Daftar'}
            </Button>
        </form>
        </AuthCard>
    );
}
