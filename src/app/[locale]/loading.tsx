export default function LocaleLoading() {
  return (
    <div className="space-y-4" aria-busy aria-label="Loading">
      <div className="skeleton-bar h-8 w-48" />
      <div className="skeleton-bar h-24 w-full" />
      <div className="skeleton-bar h-12 w-full max-w-xl" />
      <div className="skeleton-bar h-64 w-full" />
    </div>
  );
}