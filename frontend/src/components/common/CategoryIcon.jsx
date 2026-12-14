export default function CategoryIcon({ icon, className = '' }) {
    return (
        <span
        className={`inline-flex items-center justify-center w-9 h-9 rounded-xl bg-amber-100 border-2 border-[#141414] text-lg select-none shrink-0 ${className}`}
        >
        {icon || '💳'}
        </span>
    );
}