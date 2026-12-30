export default function PageLoader() {
  return (
    <div className="min-h-screen bg-base-100 flex flex-col items-center justify-center gap-5">
      <div className="relative flex items-center justify-center">
        <div className="absolute size-20 rounded-full border border-primary/20 animate-ping" />

        <div className="size-16 rounded-full border-2 border-base-300 border-t-primary animate-spin" />
      </div>

      <div className="text-center space-y-2">
        <h1 className="text-xl font-semibold tracking-[0.3em] text-base-content">AUREVA</h1>

        <p className="text-sm text-base-content/50 animate-pulse">Preparing your experience...</p>
      </div>
    </div>
  );
}
