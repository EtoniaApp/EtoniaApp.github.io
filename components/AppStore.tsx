import { APP_STORE_URL } from "@/lib/store";

/** Opens Etonia's App Store page. */
export function AppStoreButton({ small, className }: { small?: boolean; className?: string }) {
  return (
    <a
      className={`btn btn-primary ${small ? "btn-sm" : "btn-store"} ${className ?? ""}`}
      href={APP_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
    >
      {small ? (
        "Get the app"
      ) : (
        <>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 4v11" />
            <path d="m7 10 5 5 5-5" />
            <path d="M5 20h14" />
          </svg>
          <span className="btn-store-label">
            <small>Download free on the</small>
            App Store
          </span>
        </>
      )}
    </a>
  );
}
