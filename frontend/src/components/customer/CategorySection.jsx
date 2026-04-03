export default function CategorySection({ title, count, children }) {
  return (
    <section className="mb-8">
      <div className="flex items-end justify-between px-6 mb-4">
        <h3 className="font-display font-black text-[22px] tracking-tight text-neutral-900">
          {title}
          {count !== undefined && <span className="ml-3 text-sm font-semibold text-neutral-400 inline-block">({count})</span>}
        </h3>
      </div>
      {children}
    </section>
  );
}
