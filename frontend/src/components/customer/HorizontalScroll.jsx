export default function HorizontalScroll({ children }) {
  return (
    <div className="flex gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory px-4 pb-2 pt-1">
      {children}
    </div>
  );
}
