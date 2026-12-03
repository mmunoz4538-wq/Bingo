export default function Loading() {
  return (
    <div className="space-y-8" aria-busy aria-label="Loading your dashboard">
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4 py-2">
          <div className="h-4 w-40 rounded bg-empty" />
          <div className="h-12 w-3/4 rounded bg-empty" />
          <div className="flex gap-2">
            {Array.from({ length: 7 }, (_, i) => (
              <div key={i} className="h-9 w-9 rounded-md bg-empty" />
            ))}
          </div>
        </div>
        <div className="sheet h-72" />
      </div>
      <div className="sheet h-24" />
      <div className="sheet h-56" />
    </div>
  );
}
