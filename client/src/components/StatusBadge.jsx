const STATUS_STYLES = {
  true: 'bg-emerald-100 text-emerald-700',
  false: 'bg-gray-100 text-gray-700',
  completed: 'bg-emerald-100 text-emerald-700',
  approved: 'bg-sky-100 text-sky-700',
  assigned: 'bg-blue-100 text-blue-800',
  pending: 'bg-amber-100 text-amber-700',
  rejected: 'bg-rose-100 text-rose-700',
  draft: 'bg-slate-200 text-slate-600',
  available: 'bg-emerald-100 text-emerald-700',
  in_use: 'bg-blue-100 text-blue-800',
  maintenance: 'bg-amber-100 text-amber-700',
  out_of_service: 'bg-rose-100 text-rose-700',
};

export const StatusBadge = ({ status }) => {
  const getDisplayLabel = () => {
    if (status === true || status === 'true') return 'Active';
    if (status === false || status === 'false') return 'Inactive';
    return String(status);
  };

  const statusClass = STATUS_STYLES[String(status)] ?? 'bg-emerald-100 text-emerald-700';

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusClass}`}
    >
      {getDisplayLabel()}
    </span>
  );
};

export default StatusBadge;
