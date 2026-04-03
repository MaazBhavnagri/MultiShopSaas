const STATUS_CONFIG = {
  payment_pending: { label: 'Awaiting Payment', class: 'badge-payment_pending' },
  pending:         { label: 'Pending',           class: 'badge-pending' },
  accepted:        { label: 'Accepted',          class: 'badge-accepted' },
  preparing:       { label: 'Preparing',         class: 'badge-preparing' },
  ready:           { label: 'Ready!',            class: 'badge-ready' },
  completed:       { label: 'Completed',         class: 'badge-completed' },
  cancelled:       { label: 'Cancelled',         class: 'badge-cancelled' },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, class: 'badge-pending' };
  return <span className={`badge ${cfg.class}`}>{cfg.label}</span>;
}
