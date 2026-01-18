interface StatusCardProps {
  label: string;
  count: number;
  color: 'red' | 'yellow' | 'green';
}

export default function StatusCard({ label, count, color }: StatusCardProps) {
  const colors = {
    red: 'bg-red-50 border-red-200 text-red-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    green: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  };

  return (
    <div className={`p-4 rounded-xl border ${colors[color]} flex flex-col`}>
      <span className="text-sm font-medium uppercase tracking-wider">{label}</span>
      <span className="text-3xl font-bold mt-1">{count}</span>
    </div>
  );
}