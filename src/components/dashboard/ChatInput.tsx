import { useRef } from "react";
import { Paperclip, Mic, SendHorizonal, X, FileText } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { removeStagedFile, validateAndStageFiles } from "@/store/slices/chatSlice";

interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
}

export default function ChatInput({
  input,
  setInput,
  onSend,
  disabled = false,
}: ChatInputProps) {
  const dispatch = useAppDispatch();
  const { stagedFiles } = useAppSelector((s) => s.chat);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAttachmentClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      dispatch(validateAndStageFiles(filesArray));
      e.target.value = "";
    }
  };

  return (
    <div className="shrink-0 px-4 pb-5 pt-3 bg-[#0f0f0f]">
      <div className="max-w-3xl mx-auto w-full">
        <div className="flex flex-col bg-zinc-900 border border-zinc-800/70 rounded-2xl px-4 py-3 shadow-[0_0_0_1px_rgba(255,255,255,0.04)]">
          {/* Staged Files Preview */}
          {stagedFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3 pb-3 border-b border-zinc-800/50">
              {stagedFiles.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 bg-zinc-800/50 border border-zinc-700/30 rounded-xl pl-2.5 pr-8 py-1.5 text-xs text-zinc-300 relative group max-w-[200px]"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <span className="truncate font-medium text-[11px] leading-tight text-zinc-200">
                      {file.name}
                    </span>
                    <span className="text-[9px] text-zinc-500 font-mono mt-0.5">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </span>
                  </div>
                  <button
                    onClick={() => dispatch(removeStagedFile(idx))}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-zinc-750 hover:bg-rose-500/80 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    title="Remove file"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Interactive Input Row */}
          <div className="flex items-end gap-2">
            <button
              onClick={handleAttachmentClick}
              disabled={disabled}
              className="w-7 h-7 flex items-center justify-center text-zinc-500 hover:text-zinc-300 transition-colors shrink-0 mb-0.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              title="Attach files (PDF/DOCX)"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              multiple
              accept=".pdf,.docx"
              onChange={handleFileChange}
              className="hidden"
            />
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onSend();
                }
              }}
              placeholder="Ask about symptoms, reports, medications…"
              className="flex-1 bg-transparent text-sm text-zinc-200 placeholder-zinc-600 resize-none outline-none leading-relaxed max-h-32 overflow-y-auto"
              style={{ scrollbarWidth: "none" }}
              disabled={disabled}
            />
            <div className="flex items-center gap-1 shrink-0 mb-0.5">
              <button
                onClick={onSend}
                disabled={!input.trim() || disabled}
                className="w-8 h-8 rounded-xl flex items-center justify-center bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <SendHorizonal className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        </div>
        <p className="text-center text-[10px] text-zinc-700 mt-2">
          MediMind AI may make mistakes. Always consult a qualified medical professional.
        </p>
      </div>
    </div>
  );
}
