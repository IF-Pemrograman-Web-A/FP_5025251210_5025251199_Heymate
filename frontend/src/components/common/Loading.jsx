import { Loader2 } from 'lucide-react';

export default function Loading({ text = 'Loading data...' }) {
    return (
        <div className="flex flex-col items-center justify-center py-12 text-neutral-700">
        <Loader2 className="w-7 h-7 animate-spin text-[#141414] mb-2" />
        <p className="text-sm font-medium">{text}</p>
        </div>
    );
}