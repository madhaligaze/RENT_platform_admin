export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-10 w-56 animate-pulse bg-ink/6" />
      <div className="h-40 animate-pulse bg-ink/5" />
      <div className="h-40 animate-pulse bg-ink/5" />
    </div>
  );
}
