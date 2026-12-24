import { Loader2 } from "lucide-react";

export default function LoadingState({ label = "Loading workspace..." }) {
  return (
    <div className="loading-box" role="status" aria-live="polite">
      <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />
      <span>{label}</span>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
