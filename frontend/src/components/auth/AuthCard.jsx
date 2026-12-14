import { CoinLogo } from '../layout/Layout';

/** Kerangka halaman login dan daftar: kartu di tengah layar tanpa menu samping. */
export default function AuthCard({ title, subtitle, children, footer }) {
    return (
        <div className="min-h-screen flex items-center justify-center px-5 py-10 text-[#141414]">
        <div className="w-full max-w-sm">
            <div className="flex flex-col items-center mb-6">
            <div className="rounded-full p-0.5 bg-[#141414] shadow-[3px_3px_0px_#D99B26] mb-3">
                <CoinLogo className="w-14 h-14" />
            </div>
            <span className="font-black text-xl tracking-tight leading-none">HeyMate</span>
            </div>

            <div className="hm-card rounded-2xl p-6">
            <div className="border-b-2 border-[#141414] pb-3 mb-5">
                <h1 className="text-xl font-black tracking-tight">{title}</h1>
                {subtitle && <p className="text-xs text-neutral-600 mt-0.5">{subtitle}</p>}
            </div>
            {children}
            </div>

            {footer && <div className="mt-4 text-center">{footer}</div>}
        </div>
        </div>
    );
}

export const authInputClass =
    'w-full rounded-lg border-2 border-[#141414] bg-white px-3 py-2.5 text-sm font-medium text-[#141414] focus:bg-amber-50 focus:outline-none';

export const authLabelClass =
    'block text-[11px] font-extrabold uppercase tracking-wider text-neutral-700 mb-1';
