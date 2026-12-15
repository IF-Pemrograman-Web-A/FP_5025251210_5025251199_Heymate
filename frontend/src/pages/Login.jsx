import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import AuthCard, { authInputClass, authLabelClass } from '../components/auth/AuthCard';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { getMe, login, logout } from '../services/auth';

export default function Login() {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [akun, setAkun] = useState(null);

    // kalau masih ada sesi aktif, tampilkan siapa yang sedang masuk
    useEffect(() => {
        let active = true;
        getMe()
        .then((me) => {
            if (active) setAkun(me);
        })
        .catch(() => {});
        return () => {
        active = false;
        };
    }, []);

    const masuk = async (event) => {
        event.preventDefault();
        if (!username.trim() || !password) {
        setError('Username dan password wajib diisi.');
        return;
        }

        setLoading(true);
        setError('');
        try {
        await login(username.trim(), password);
        navigate('/', { replace: true });
        } catch (err) {
        setError(err.message || 'Login gagal.');
        } finally {
        setLoading(false);
        }
    };

    const keluar = async () => {
        setLoading(true);
        try {
        await logout();
        setAkun(null);
        } catch (err) {
        setError(err.message || 'Logout gagal.');
        } finally {
        setLoading(false);
        }
    };

    if (akun) {
        return (
        <AuthCard title="Account" subtitle="Kamu sedang masuk">
            <p className="text-sm mb-5">
            Masuk sebagai <span className="font-black">{akun.username}</span>
            </p>
            {error && <div className="mb-4"><Alert type="error" message={error} onClose={() => setError('')} /></div>}
            <div className="flex gap-2">
            <Button className="flex-1" onClick={() => navigate('/')}>Ke Dashboard</Button>
            <Button variant="secondary" onClick={keluar} disabled={loading}>
                <LogOut className="w-4 h-4" />
                Logout
            </Button>
            </div>
        </AuthCard>
        );
    }

    return (
        <AuthCard
        title="Login"
        footer={
            <p className="text-xs text-neutral-600">
            Belum Punya Akun ?{' '}
            <Link to="/register" className="font-extrabold text-[#141414] underline underline-offset-2 hover:text-amber-700">
                Daftar
            </Link>
            </p>
        }
        >
        <form onSubmit={masuk} className="space-y-4">
            {error && <Alert type="error" message={error} onClose={() => setError('')} />}

            <div>
            <label htmlFor="login-username" className={authLabelClass}>Username</label>
            <input
                id="login-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={authInputClass}
            />
            </div>

            <div>
            <label htmlFor="login-password" className={authLabelClass}>Password</label>
            <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={authInputClass}
            />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Memproses...' : 'Login'}
            </Button>
        </form>
        </AuthCard>
    );
}
