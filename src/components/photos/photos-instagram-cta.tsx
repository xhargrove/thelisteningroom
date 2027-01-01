import { TLX_SOCIAL_LINKS } from "@/lib/social-links";

export function PhotosInstagramCta() {
  return (
    <div className="mt-16 text-center sm:mt-20">
      <div className="empty-panel">
        <svg
          className="h-12 w-12 text-zinc-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          aria-hidden
        >
          <rect x="3" y="3" width="18" height="18" rx="5" ry="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
        </svg>
        <div>
          <h2 className="mb-2 text-xl font-bold text-white">Want to see more?</h2>
          <p className="mb-4 max-w-md text-sm text-zinc-300">
            Follow on Instagram for daily updates and behind-the-scenes from the room.
          </p>
          <a
            href={TLX_SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="ui-btn-primary px-6 py-3"
          >
            Follow on Instagram
          </a>
        </div>
      </div>
    </div>
  );
}
