import type { ArtworkMotif } from "@/types/pos";

type ProductArtworkProps = {
  motif: ArtworkMotif;
  isOutOfStock?: boolean;
};

/**
 * Ilustrasi vektor bertema dark-fantasy untuk tiap item merchandise
 * agar tampilan grid tetap bersih tanpa ketergantungan gambar eksternal.
 */
export function ProductArtwork({
  motif,
  isOutOfStock = false,
}: ProductArtworkProps) {
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#13111a] ${
        isOutOfStock ? "opacity-45 grayscale" : ""
      }`}
    >
      {/* Aura latar halus khas dark fantasy */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(217,107,39,0.12),transparent_68%)]" />

      {/* Aksen garis sudut minimal */}
      <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#3b324a]" />
      <span className="pointer-events-none absolute right-2 bottom-2 h-2 w-2 border-r border-b border-[#3b324a]" />

      {motif === "keychain-chibi" && (
        <svg
          viewBox="0 0 96 96"
          className="h-16 w-16 text-[#e59a4c]"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="48"
            cy="22"
            r="9"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M48 31v7"
            stroke="#9a92a6"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M48 38l19 11-5 24-14 9-14-9-5-24 19-11z"
            fill="#1b1725"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="42" cy="54" r="2.2" fill="#f2ece1" />
          <circle cx="54" cy="54" r="2.2" fill="#f2ece1" />
          <path
            d="M44 62l4 3 4-3"
            stroke="#d96b27"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )}

      {motif === "keychain-maskot" && (
        <svg
          viewBox="0 0 96 96"
          className="h-16 w-16 text-[#d46f6a]"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="48"
            cy="20"
            r="8"
            stroke="#c9973e"
            strokeWidth="2"
          />
          <path
            d="M48 28v8"
            stroke="#9a92a6"
            strokeWidth="2"
          />
          <path
            d="M32 42l16-8 16 8v22c0 9-16 16-16 16s-16-7-16-16V42z"
            fill="#1a1624"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M39 50l6 4-6 3M57 50l-6 4 6 3"
            stroke="#f2ece1"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )}

      {motif === "sticker-diecut" && (
        <svg
          viewBox="0 0 96 96"
          className="h-16 w-16 text-[#6bb897]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M48 16l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3 9-18z"
            fill="#171b22"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle
            cx="48"
            cy="49"
            r="9"
            stroke="#e59a4c"
            strokeWidth="1.8"
          />
          <path
            d="M66 64l10-10v10H66z"
            fill="#2b2638"
            stroke="#9a92a6"
            strokeWidth="1.4"
          />
        </svg>
      )}

      {motif === "sticker-pack" && (
        <svg
          viewBox="0 0 96 96"
          className="h-16 w-16 text-[#7ba9d9]"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="22"
            y="24"
            width="36"
            height="46"
            rx="2"
            transform="rotate(-8 22 24)"
            fill="#171522"
            stroke="#5a516c"
            strokeWidth="1.8"
          />
          <rect
            x="36"
            y="20"
            width="38"
            height="50"
            rx="2"
            fill="#1b1826"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M55 33l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1 4-8z"
            stroke="#e59a4c"
            strokeWidth="1.6"
          />
          <path
            d="M44 60h22"
            stroke="#9a92a6"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      )}

      {motif === "figure-mecha" && (
        <svg
          viewBox="0 0 96 96"
          className="h-16 w-16 text-[#e59a4c]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M32 22l16-7 16 7 6 18-7 18H33L26 40l6-18z"
            fill="#191624"
            stroke="#9a92a6"
            strokeWidth="2"
          />
          <path
            d="M28 32l-8-10 12 4M68 32l8-10-12 4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M35 42h26l-4 6H39l-4-6z"
            fill="#d96b27"
          />
          <path
            d="M26 74c2-10 10-15 22-15s20 5 22 15H26z"
            fill="#15131f"
            stroke="#6e6580"
            strokeWidth="1.8"
          />
          <ellipse
            cx="48"
            cy="77"
            rx="26"
            ry="4"
            stroke="#3a324a"
            strokeWidth="1.5"
          />
        </svg>
      )}

      {motif === "figure-chibi" && (
        <svg
          viewBox="0 0 96 96"
          className="h-16 w-16 text-[#b995e2]"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="48"
            cy="34"
            r="14"
            fill="#191624"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M39 24l9-9 9 9"
            stroke="#e59a4c"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="43" cy="35" r="1.8" fill="#f2ece1" />
          <circle cx="53" cy="35" r="1.8" fill="#f2ece1" />
          <path
            d="M34 69l5-21h18l5 21H34z"
            fill="#161420"
            stroke="#8c839e"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="74"
            rx="22"
            ry="4"
            stroke="#4c425f"
            strokeWidth="1.6"
          />
        </svg>
      )}
    </div>
  );
}
