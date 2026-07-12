import { useRef } from "react";
import { Paperclip, SendHorizonal } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { removeStagedFile, validateAndStageFiles } from "@/store/slices/chatSlice";
import type { FileItem } from "@/api/chat";
import FileChip from "@/components/ui/FileChip";

interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
  selectedLibraryFiles?: FileItem[];
  onRemoveLibraryFile?: (fileId: string) => void;
  onOpenLibrary?: () => void;
}

export default function ChatInput({
  input,
  setInput,
  onSend,
  disabled = false,
  selectedLibraryFiles = [],
  onRemoveLibraryFile,
  onOpenLibrary,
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

  const hasFiles =
    stagedFiles.length > 0 ||
    (selectedLibraryFiles && selectedLibraryFiles.length > 0);

  return (
    <div className="shrink-0 px-4 pb-5 pt-3 bg-[#0f0f0f]">
      <div className="max-w-3xl mx-auto w-full">
        <div className="flex flex-col bg-zinc-900 border border-zinc-800/70 rounded-2xl px-4 py-3 shadow-[0_0_0_1px_rgba(255,255,255,0.04)]">
          {/* ── File Chips ─────────────────────────────────── */}
          {hasFiles && (
            <div className="flex flex-wrap justify-end gap-2 mb-3 pb-3 border-b border-zinc-800/50">
              {/* Library / vault files */}
              {selectedLibraryFiles.map((file) => (
                <FileChip
                  key={`vault-${file.id}`}
                  fileName={file.fileName}
                  fileSize={file.fileSize || 0}
                  mimeType={file.mimeType}
                  variant="library"
                  onRemove={
                    onRemoveLibraryFile
                      ? () => onRemoveLibraryFile(file.id)
                      : undefined
                  }
                />
              ))}

              {/* Staged (newly attached) files */}
              {stagedFiles.map((file, idx) => (
                <FileChip
                  key={`staged-${idx}`}
                  fileName={file.name}
                  fileSize={file.size}
                  mimeType={file.type}
                  onRemove={() => dispatch(removeStagedFile(idx))}
                />
              ))}
            </div>
          )}

          {/* ── Input Row ──────────────────────────────────── */}
          <div className="flex items-end gap-2">
            <div className="flex items-center gap-1 shrink-0 mb-0.5">
              <button
                onClick={handleAttachmentClick}
                disabled={disabled}
                className="w-7 h-7 flex items-center justify-center text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                title="Attach files (PDF/DOCX)"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              {onOpenLibrary && (
                <button
                  onClick={onOpenLibrary}
                  disabled={disabled}
                  className="w-7 h-7 flex items-center justify-center text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  title="Select from library"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2m14 0V9a2 2 0 0 0-2-2M5 11V9a2 2 0 0 1 2-2m0 0V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2M7 7h10" />
                  </svg>
                </button>
              )}
            </div>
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
                disabled={(!input.trim() && stagedFiles.length === 0 && selectedLibraryFiles.length === 0) || disabled}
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
