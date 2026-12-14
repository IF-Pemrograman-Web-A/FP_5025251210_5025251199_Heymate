import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/60 backdrop-blur-[2px] p-4">
        <div className="hm-card w-full max-w-lg rounded-2xl p-6">
            <div className="flex items-center justify-between border-b-2 border-[#141414] pb-3 mb-4">
            <h3 className="text-base font-black text-[#141414]">{title}</h3>
            <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-1 border border-transparent hover:border-[#141414] hover:bg-amber-100 text-[#141414] cursor-pointer"
            >
                <X className="w-5 h-5" />
            </button>
            </div>
            {children}
        </div>
        </div>
    );
}