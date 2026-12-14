/** Deretan tombol kategori untuk menyaring daftar transaksi. */
export default function CategoryFilter({ categories = [], value = '', onChange }) {
    const chip = (aktif) =>
        `inline-flex items-center gap-1.5 shrink-0 rounded-xl border-2 border-[#141414] px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
        aktif
            ? 'bg-amber-400 shadow-[3px_3px_0px_#141414] -translate-y-0.5'
            : 'bg-[#FFFDF9] hover:bg-amber-50'
        }`;

    return (
        <div className="hm-card rounded-2xl p-4">
        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-neutral-700 mb-2">
            Filter by Category
        </span>
        <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onChange('')} className={chip(value === '')}>
            All
            </button>
            {categories.map((c) => (
            <button
                key={c.id}
                type="button"
                onClick={() => onChange(String(c.id))}
                className={chip(value === String(c.id))}
            >
                <span>{c.ikon}</span>
                <span>{c.nama}</span>
            </button>
            ))}
        </div>
        </div>
    );
}
