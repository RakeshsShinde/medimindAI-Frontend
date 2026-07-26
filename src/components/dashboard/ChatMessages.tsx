import { useState } from "react";
import { useAppSelector } from "@/store";
import { Stethoscope, Sparkles, Copy, Check } from "lucide-react";
import { getInitials } from "@/helpers";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import type { FileItem, ToolData } from "@/api/chat";
import FileChip from "@/components/ui/FileChip";
import BMICard from "@/components/dashboard/BMICard";
import MedicineCard from "./MedicineLookupCard";


const markdownComponents = {
  h1: ({ node, ...props }) => <h1 className="text-base font-bold text-white mt-3 mb-1.5 first:mt-0" {...props} />,
  h2: ({ node, ...props }) => <h2 className="text-sm font-semibold text-white mt-2.5 mb-1 first:mt-0" {...props} />,
  h3: ({ node, ...props }) => <h3 className="text-xs font-semibold text-zinc-100 mt-2 mb-1 first:mt-0" {...props} />,
  p: ({ node, ...props }) => <p className="mb-2 last:mb-0 text-zinc-300 leading-relaxed" {...props} />,
  ul: ({ node, ...props }) => <ul className="list-disc pl-5 mb-2.5 space-y-1 text-zinc-300" {...props} />,
  ol: ({ node, ...props }) => <ol className="list-decimal pl-5 mb-2.5 space-y-1 text-zinc-300" {...props} />,
  li: ({ node, ...props }) => <li className="text-zinc-300 pl-0.5" {...props} />,
  strong: ({ node, ...props }) => <strong className="font-bold text-white" {...props} />,
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  time: string;
  files?: FileItem[];
  toolData?: ToolData;
}

interface ChatMessagesProps {
  messages: Message[];
  loading: boolean;
  onSuggestionClick: (prompt: string) => void;
  bottomRef: React.RefObject<HTMLDivElement | null>;
}

const formatAssistantMessage = (content: string) => {
  let formatted = content.replace(
    /(\*\*(?:Summary|Key Findings|Interpretation|Limitations|Recommendation|Health Tips|Health tips)\*\*)/g,
    "\n\n$1"
  );
  formatted = formatted.replace(/\n{3,}/g, "\n\n");
  return formatted.trim();
};

export default function ChatMessages({
  messages,
  loading,
  onSuggestionClick,
  bottomRef,
}: ChatMessagesProps) {
  const { user } = useAppSelector((s) => s.auth);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copied to clipboard!");
    setTimeout(() => {
      setCopiedId(null);
    }, 2500);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
      {loading ? (
        <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
          <div className="w-10 h-10 rounded-full border-4 border-zinc-800 border-t-blue-500 animate-spin" />
          <p className="text-sm text-zinc-500">Loading conversation history...</p>
        </div>
      ) : (
        <>
          {/* Empty state */}
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center">
                <Stethoscope className="w-7 h-7 text-blue-500" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">MediMind AI</h2>
                <p className="text-sm text-zinc-500 mt-1 max-w-sm">
                  Ask me about symptoms, upload a report, or describe your health concern.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2 w-full max-w-sm">
                {[
                  "Analyze my blood report",
                  "Explain my MRI results",
                  "Check medication side effects",
                  "What does my ECG mean?",
                ].map((s) => (
                  <button
                    key={s}
                    onClick={() => onSuggestionClick(s)}
                    className="text-left px-3 py-2.5 rounded-xl border border-zinc-800 bg-zinc-900/50 text-xs text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800/50 transition-colors cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.length > 0 && (
            <div className="max-w-3xl mx-auto w-full space-y-6">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 group/msg ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-blue-600/15 border border-blue-500/25 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="w-4 h-4 text-blue-400" />
                    </div>
                  )}
                  <div
                    className={`max-w-[75%] ${msg.role === "user" ? "items-end" : "items-start"
                      } flex flex-col gap-1`}
                  >
                    <div
                      className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.role === "user"
                        ? "bg-blue-600 text-white rounded-br-sm whitespace-pre-wrap"
                        : "bg-zinc-900 text-zinc-200 border border-zinc-800/60 rounded-bl-sm"
                        }`}
                    >
                      {msg.role === "user" ? (
                        msg.content
                      ) : msg.toolData?.type === "medicine_lookup" ? (
                        <div className="flex flex-col gap-3 py-1">
                          <MedicineCard data={msg.toolData.data} />
                          {msg.content && (
                            <div className="text-sm text-zinc-300 leading-relaxed">
                              <ReactMarkdown components={markdownComponents}>
                                {formatAssistantMessage(msg.content)}
                              </ReactMarkdown>
                            </div>
                          )}
                        </div>
                      ) : msg.toolData?.type === "bmi_calculator" ? (
                        <div className="flex flex-col gap-3 py-1">
                          <BMICard data={msg.toolData.data} />
                          {msg.content && (
                            <div className="text-sm text-zinc-300 leading-relaxed">
                              <ReactMarkdown
                                components={markdownComponents}
                              >
                                {formatAssistantMessage(msg.content)}
                              </ReactMarkdown>
                            </div>
                          )}
                        </div>
                      ) : (
                        <ReactMarkdown
                          components={{
                            h1: ({ node, ...props }) => <h1 className="text-base font-bold text-white mt-3 mb-1.5 first:mt-0" {...props} />,
                            h2: ({ node, ...props }) => <h2 className="text-sm font-semibold text-white mt-2.5 mb-1 first:mt-0" {...props} />,
                            h3: ({ node, ...props }) => <h3 className="text-xs font-semibold text-zinc-100 mt-2 mb-1 first:mt-0" {...props} />,
                            p: ({ node, ...props }) => <p className="mb-2 last:mb-0 text-zinc-300 leading-relaxed" {...props} />,
                            ul: ({ node, ...props }) => <ul className="list-disc pl-5 mb-2.5 space-y-1 text-zinc-300" {...props} />,
                            ol: ({ node, ...props }) => <ol className="list-decimal pl-5 mb-2.5 space-y-1 text-zinc-300" {...props} />,
                            li: ({ node, ...props }) => <li className="text-zinc-300 pl-0.5" {...props} />,
                            strong: ({ node, ...props }) => <strong className="font-bold text-white" {...props} />,
                            em: ({ node, ...props }) => <em className="italic text-zinc-400" {...props} />,
                            code: ({ node, ...props }) => <code className="bg-zinc-800 px-1 py-0.5 rounded text-zinc-100 text-xs font-mono" {...props} />,
                            pre: ({ node, ...props }) => <pre className="bg-zinc-950 p-3 rounded-lg overflow-x-auto text-xs font-mono my-3 border border-zinc-800/50" {...props} />,
                          }}
                        >
                          {formatAssistantMessage(msg.content)}
                        </ReactMarkdown>
                      )}
                    </div>
                    {msg.files && msg.files.length > 0 && (
                      <div className={`flex flex-wrap gap-2 mt-2 w-full ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                        {msg.files.map((file) => (
                          <FileChip
                            key={file.id}
                            fileName={file.fileName}
                            fileSize={file.fileSize || 0}
                            mimeType={file.mimeType}
                            href={file.fileUrl}
                          />
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2 px-1 mt-0.5 min-h-[16px]">
                      <span className="text-[10px] text-zinc-650">{msg.time}</span>
                      <button
                        onClick={() => handleCopy(msg.content, msg.id)}
                        className={`text-zinc-600 hover:text-zinc-300 p-0.5 rounded transition-all cursor-pointer opacity-0 group-hover/msg:opacity-100 ${copiedId === msg.id ? "opacity-100! text-emerald-500 hover:text-emerald-400" : ""
                          }`}
                        title="Copy message"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>
                  {msg.role === "user" && (
                    <div className="w-8 h-8 rounded-full bg-linear-to-br from-blue-600 to-indigo-700 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-[10px] font-bold text-white">
                        {getInitials(user?.email || "")}
                      </span>
                    </div>
                  )}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
