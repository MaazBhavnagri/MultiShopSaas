export default function CategorySection({ title, count, children }) {
  return (
    <section className="mb-6">
      <div className="flex items-end justify-between px-5 mb-3.5">
        <h3 className="font-display font-bold text-[19px] tracking-tight text-neutral-800">
          {title}
          {count !== undefined && <span className="ml-2 text-sm font-medium text-neutral-400">({count})</span>}
        </h3>
      </div>
      {children}
    </section>
  );
}
