export default function DeliverableProgress({ rows }) {
  const total = rows.length;
  const done = rows.filter((row) => row.done).length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="rounded-md border border-border bg-background px-3 py-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted-foreground">
          Checklist progress
        </span>
        <span className="font-mono text-[12px] font-medium text-foreground">
          {done} of {total} · {percent}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Deliverables completed"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary"
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
