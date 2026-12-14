import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export default function Alert({ type = 'error', message, onClose }) {
    if (!message) return null;

    const styles = {
        error: {
        wrap: 'bg-amber-100 border-2 border-[#141414] text-[#141414] shadow-[4px_4px_0px_#141414]',
        badge: 'bg-rose-600 text-white border border-[#141414]',
        label: 'NOTICE',
        Icon: AlertTriangle,
        },
        success: {
        wrap: 'bg-emerald-50 border-2 border-[#141414] text-[#141414] shadow-[4px_4px_0px_#141414]',
        badge: 'bg-emerald-600 text-white border border-[#141414]',
        label: 'SUCCESS',
        Icon: CheckCircle2,
        },
        info: {
        wrap: 'bg-[#FFFDF9] border-2 border-[#141414] text-[#141414] shadow-[4px_4px_0px_#141414]',
        badge: 'bg-amber-400 text-[#141414] border border-[#141414]',
        label: 'INFO',
        Icon: Info,
        },
    };

    const { wrap, badge, label, Icon } = styles[type] || styles.error;

    return (
        <div className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm ${wrap}`}>
        <div className="flex items-center gap-3 min-w-0">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black tracking-wider shrink-0 ${badge}`}>
            <Icon className="w-3.5 h-3.5" />
            {label}
            </span>
            <span className="font-medium truncate">{message}</span>
        </div>
        {onClose && (
            <button
            type="button"
            onClick={onClose}
            aria-label="Close notification"
            className="p-1 rounded-lg border border-transparent hover:border-[#141414] hover:bg-white/70 transition-colors cursor-pointer shrink-0"
            >
            <X className="w-4 h-4" />
            </button>
        )}
        </div>
    );
}