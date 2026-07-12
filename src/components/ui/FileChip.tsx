import { X } from "lucide-react";

// ── SVG icons ──────────────────────────────────────────────────────────

function PdfIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6 2C4.9 2 4 2.9 4 4v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6H6z"
        fill="#EF4444"
        fillOpacity="0.15"
        stroke="#EF4444"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M14 2v6h6" stroke="#EF4444" strokeWidth="1.2" strokeLinejoin="round" />
      <text
        x="12"
        y="16.5"
        textAnchor="middle"
        fontSize="5.5"
        fontWeight="800"
        fill="#EF4444"
        fontFamily="Inter, system-ui, sans-serif"
      >
        PDF
      </text>
    </svg>
  );
}

function DocxIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6 2C4.9 2 4 2.9 4 4v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6H6z"
        fill="#3B82F6"
        fillOpacity="0.15"
        stroke="#3B82F6"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M14 2v6h6" stroke="#3B82F6" strokeWidth="1.2" strokeLinejoin="round" />
      <text
        x="12"
        y="16.5"
        textAnchor="middle"
        fontSize="4.2"
        fontWeight="800"
        fill="#3B82F6"
        fontFamily="Inter, system-ui, sans-serif"
      >
        DOC
      </text>
    </svg>
  );
}

function GenericFileIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6 2C4.9 2 4 2.9 4 4v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6H6z"
        fill="#A78BFA"
        fillOpacity="0.15"
        stroke="#A78BFA"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M14 2v6h6" stroke="#A78BFA" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

// ── Helpers ─────────────────────────────────────────────────────────────

function getFileIcon(fileName: string, mimeType?: string) {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (
    ext === "pdf" ||
    mimeType === "application/pdf"
  ) {
    return <PdfIcon className="w-7 h-7 shrink-0" />;
  }
  if (
    ext === "docx" ||
    ext === "doc" ||
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimeType === "application/msword"
  ) {
    return <DocxIcon className="w-7 h-7 shrink-0" />;
  }
  return <GenericFileIcon className="w-7 h-7 shrink-0" />;
}

/** Truncate a file name while keeping the extension visible. */
function truncateFileName(name: string, maxLen: number = 18): string {
  if (name.length <= maxLen) return name;
  const dotIndex = name.lastIndexOf(".");
  if (dotIndex === -1) return name.slice(0, maxLen) + "…";
  const ext = name.slice(dotIndex); // e.g. ".pdf"
  const baseName = name.slice(0, dotIndex);
  const allowedBase = maxLen - ext.length - 1; // 1 for the "…"
  if (allowedBase < 4) return name.slice(0, maxLen) + "…";
  return baseName.slice(0, allowedBase) + "…" + ext;
}

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  if (bytes >= 1024) return (bytes / 1024).toFixed(0) + " KB";
  return bytes + " B";
}

// ── Types ───────────────────────────────────────────────────────────────

interface FileChipProps {
  /** Display name of the file */
  fileName: string;
  /** Size in bytes */
  fileSize: number;
  /** MIME type for icon detection (optional, falls back to extension) */
  mimeType?: string;
  /** Optional URL — makes the chip clickable */
  href?: string;
  /** Called when the remove button is clicked. If omitted, no remove button. */
  onRemove?: () => void;
  /** Visual variant */
  variant?: "default" | "library";
}

// ── Component ───────────────────────────────────────────────────────────

export default function FileChip({
  fileName,
  fileSize,
  mimeType,
  href,
  onRemove,
  variant = "default",
}: FileChipProps) {
  const icon = getFileIcon(fileName, mimeType);
  const displayName = truncateFileName(fileName);
  const size = formatSize(fileSize);

  const borderColor =
    variant === "library"
      ? "border-blue-800/40 hover:border-blue-600/60"
      : "border-zinc-700/40 hover:border-zinc-600/60";
  const bgColor =
    variant === "library"
      ? "bg-blue-950/30 hover:bg-blue-950/50"
      : "bg-zinc-800/40 hover:bg-zinc-800/70";
  const tagColor =
    variant === "library"
      ? "bg-blue-500/15 text-blue-400"
      : "";

  const content = (
    <div
      className={`
        group/chip relative flex items-center gap-2.5
        ${bgColor} ${borderColor}
        border rounded-xl pl-2.5 pr-2 py-2
        transition-all duration-200
        backdrop-blur-sm
        max-w-[220px]
        ${onRemove ? "pr-8" : "pr-3"}
      `}
      title={fileName}
    >
      {icon}

      <div className="flex flex-col min-w-0 gap-0.5">
        <span className="text-[11px] font-semibold leading-tight text-zinc-200 tracking-tight">
          {displayName}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] text-zinc-500 font-mono">{size}</span>
          {variant === "library" && (
            <span
              className={`text-[8px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-md ${tagColor}`}
            >
              Library
            </span>
          )}
        </div>
      </div>

      {onRemove && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onRemove();
          }}
          className="
            absolute right-1.5 top-1/2 -translate-y-1/2
            w-5 h-5 rounded-full
            bg-zinc-700/60 hover:bg-rose-500/80
            text-zinc-400 hover:text-white
            flex items-center justify-center
            transition-all duration-200
            opacity-0 group-hover/chip:opacity-100
            cursor-pointer
          "
          title="Remove"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="block w-fit">
        {content}
      </a>
    );
  }

  return content;
}
