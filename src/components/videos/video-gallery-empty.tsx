export function VideoGalleryEmpty() {
  return (
    <div className="py-12 text-center sm:py-16">
      <div className="empty-panel">
        <svg
          className="h-12 w-12 text-zinc-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          aria-hidden
        >
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M10 9l5 3-5 3V9z" fill="currentColor" stroke="none" />
        </svg>
        <div>
          <p className="text-lg font-semibold text-white">No videos yet</p>
          <p className="mt-2 max-w-md text-sm text-zinc-300">
            Check back after the next Listening Xperience — new sets will land here.
          </p>
        </div>
      </div>
    </div>
  );
}
