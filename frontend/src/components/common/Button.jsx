export default function Button({
    children,
    type = 'button',
    variant = 'primary',
    size = 'md',
    disabled = false,
    className = '',
    ...props
    }) {
    const variants = {
        primary: 'hm-btn-press bg-amber-400 hover:bg-amber-300 text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0px_#141414] font-extrabold',
        secondary: 'hm-btn-press bg-[#FFFDF9] hover:bg-amber-50 text-[#141414] border-2 border-[#141414] shadow-[2px_2px_0px_#141414] font-bold',
        danger: 'hm-btn-press bg-rose-600 hover:bg-rose-500 text-white border-2 border-[#141414] shadow-[2px_2px_0px_#141414] font-extrabold',
        ghost: 'bg-transparent hover:bg-amber-100/70 text-[#141414] font-bold',
    };

    const sizes = {
        sm: 'px-3 py-1.5 text-xs',
        md: 'px-4 py-2 text-sm',
        lg: 'px-5 py-2.5 text-base',
    };

    return (
        <button
        type={type}
        disabled={disabled}
        className={`inline-flex items-center justify-center gap-2 rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
        >
        {children}
        </button>
    );
}