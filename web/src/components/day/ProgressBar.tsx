type ProgressBarProps = {
  completed: number;
  amount: number;
  label: string;
};

export function ProgressBar({ completed, amount, label }: ProgressBarProps) {
  const percentage = amount > 0 ? Math.round((completed / amount) * 100) : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentage}
      aria-valuetext={`${completed} of ${amount} habits completed`}
      className="h-3 w-full overflow-hidden rounded-full bg-zinc-700"
    >
      <div
        className="h-full rounded-full bg-violet-600 transition-[width] duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
