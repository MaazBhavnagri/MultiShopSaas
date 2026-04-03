export default function Spinner({ size = 24 }) {
  return (
    <div
      className="inline-block animate-spin rounded-full border-2 border-current border-t-transparent"
      style={{ width: size, height: size, opacity: 0.65 }}
      role="status"
      aria-label="Loading"
    />
  );
}
