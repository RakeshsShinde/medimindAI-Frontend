interface LogoutOverlayProps {
  visible: boolean;
  message?: string;
  subMessage?: string;
}

export default function LogoutOverlay({
  visible,
  message = "Signing you out…",
  subMessage = "Clearing your session securely",
}: LogoutOverlayProps) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-9999 flex flex-col items-center justify-center bg-zinc-950/60 backdrop-blur-sm">

      {/* Spinner */}
      <div className="relative flex items-center justify-center mb-5">
        {/* Dashed outer track */}
        <span className="absolute w-14 h-14 rounded-full border-2 border-dashed border-zinc-700" />
        {/* Spinning blue arc */}
        <span className="w-14 h-14 rounded-full border-2 border-transparent border-t-blue-500 animate-spin" />
      </div>

      {/* Text */}
      <p className="text-sm font-medium text-zinc-200 tracking-wide">{message}</p>
      <p className="text-[11px] text-zinc-500 mt-1">{subMessage}</p>
    </div>
  );
}
