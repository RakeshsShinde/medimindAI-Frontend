import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/store";
import { clearCredentials } from "@/store/slices/authSlice";
import {
  createChatThunk,
  fetchRecentChatsThunk,
  fetchChatMessagesThunk,
  sendMessageThunk,
  clearChats,
  validateAndStageFiles,
} from "@/store/slices/chatSlice";
import { logout } from "@/api/auth";
import { toast } from "sonner";
import { getUserVaultFiles, type FileItem } from "@/api/chat";

import ChatSidebar from "@/components/dashboard/ChatSidebar";
import ChatHeader from "@/components/dashboard/ChatHeader";
import ChatMessages, { type Message } from "@/components/dashboard/ChatMessages";
import ChatInput from "@/components/dashboard/ChatInput";
import LogoutOverlay from "@/components/LogoutOverlay";

export default function DashboardPage() {
  const { activeChatId, messages: reduxMessages, messagesLoading, stagedFiles } = useAppSelector((s) => s.chat);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);
  const [input, setInput] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const dragCounter = useRef(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Vault document library states
  const [libraryModalOpen, setLibraryModalOpen] = useState(false);
  const [vaultFiles, setVaultFiles] = useState<FileItem[]>([]);
  const [vaultLoading, setVaultLoading] = useState(false);
  const [selectedLibraryFileIds, setSelectedLibraryFileIds] = useState<string[]>([]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter") {
      dragCounter.current++;
      setDragActive(true);
    } else if (e.type === "dragleave") {
      dragCounter.current--;
      if (dragCounter.current === 0) {
        setDragActive(false);
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    dragCounter.current = 0;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArray = Array.from(e.dataTransfer.files);
      dispatch(validateAndStageFiles(filesArray));
    }
  };

  // Fetch recent chats on mount
  useEffect(() => {
    dispatch(fetchRecentChatsThunk(undefined));
  }, [dispatch]);

  // Fetch messages for active chat
  useEffect(() => {
    if (activeChatId) {
      dispatch(fetchChatMessagesThunk(activeChatId));
    }
  }, [dispatch, activeChatId]);

  const currentMessages = activeChatId ? (reduxMessages[activeChatId] || []) : [];

  const formatTime = (isoString?: string) => {
    if (!isoString) return "";
    try {
      return new Date(isoString).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  const displayMessages: Message[] = currentMessages.map((msg) => ({
    id: msg.id,
    role: msg.role,
    content: msg.content,
    time: formatTime(msg.createdAt),
    files: msg.files,
    toolData: msg.toolData,
  }));

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentMessages]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success("Signed out successfully!");
    } catch {
      toast.error("Sign out error — clearing local state.");
    } finally {
      dispatch(clearCredentials());
      dispatch(clearChats());
      navigate("/", { replace: true });
    }
  };

  const openLibraryModal = async () => {
    setLibraryModalOpen(true);
    setVaultLoading(true);
    try {
      const res = await getUserVaultFiles();
      if (res.success) {
        setVaultFiles(res.data);
      }
    } catch {
      toast.error("Failed to load your document vault.");
    } finally {
      setVaultLoading(false);
    }
  };

  const handleToggleLibraryFile = (fileId: string) => {
    setSelectedLibraryFileIds((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId]
    );
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;

    setInput("");

    let chatId = activeChatId;
    if (!chatId) {
      const result = await dispatch(createChatThunk());
      if (createChatThunk.fulfilled.match(result)) {
        chatId = result.payload.id;
      } else {
        toast.error("Failed to start a new chat session.");
        return;
      }
    }

    if (chatId) {
      dispatch(sendMessageThunk({
        chatId,
        message: text,
        files: stagedFiles,
        existingFileIds: selectedLibraryFileIds
      }));
      setSelectedLibraryFileIds([]);
    }
  };

  const handleSuggestionClick = (prompt: string) => {
    setInput(prompt);
  };

  return (
    <div className="flex h-screen bg-[#0f0f0f] text-zinc-100 overflow-hidden font-sans">
      <LogoutOverlay visible={isLoggingOut} />

      {/* ── LEFT SIDEBAR ── */}
      <ChatSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
      />

      {/* ── MAIN AREA ── */}
      <div
        className="flex flex-col flex-1 min-w-0 relative"
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        {dragActive && (
          <div className="absolute inset-0 bg-[#0f0f0f]/90 backdrop-blur-xs z-50 flex flex-col items-center justify-center border-2 border-dashed border-blue-500/40 m-4 rounded-2xl pointer-events-none">
            <div className="flex flex-col items-center gap-3 text-center p-6">
              <div className="w-16 h-16 bg-blue-600/10 rounded-2xl flex items-center justify-center border border-blue-500/20 animate-pulse">
                <svg
                  className="w-8 h-8 text-blue-500"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  viewBox="0 0 24 24"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="17 8 12 3 7 8"></polyline>
                  <line x1="12" y1="3" x2="12" y2="15"></line>
                </svg>
              </div>
              <h3 className="text-base font-semibold text-white mt-2">Upload your medical documents</h3>
              <p className="text-zinc-500 text-xs max-w-xs leading-normal">
                Drop your PDF or DOCX reports anywhere in this area to analyze them with MediMind AI.
              </p>
            </div>
          </div>
        )}

        <ChatHeader
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          onLogout={handleLogout}
          isLoggingOut={isLoggingOut}
        />

        <ChatMessages
          messages={displayMessages}
          loading={messagesLoading}
          onSuggestionClick={handleSuggestionClick}
          bottomRef={bottomRef}
        />

        <ChatInput
          input={input}
          setInput={setInput}
          onSend={handleSend}
          selectedLibraryFiles={vaultFiles.filter((f) => selectedLibraryFileIds.includes(f.id))}
          onRemoveLibraryFile={(fileId) => setSelectedLibraryFileIds((prev) => prev.filter((id) => id !== fileId))}
          onOpenLibrary={openLibraryModal}
        />

        {/* Document Library Modal */}
        {libraryModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
              {/* Header */}
              <div className="px-5 py-4 border-b border-zinc-850 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-white">Document Library</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">Select documents from your vault to attach to this message</p>
                </div>
                <button
                  onClick={() => setLibraryModalOpen(false)}
                  className="text-zinc-400 hover:text-zinc-200 cursor-pointer transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Document List */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {vaultLoading ? (
                  <div className="flex flex-col items-center justify-center py-10 gap-3">
                    <div className="w-8 h-8 rounded-full border-3 border-zinc-800 border-t-blue-500 animate-spin" />
                    <span className="text-xs text-zinc-550">Loading documents...</span>
                  </div>
                ) : vaultFiles.length === 0 ? (
                  <div className="text-center py-10 text-zinc-500 text-xs">
                    No documents found in your vault. Upload new files during a chat to save them.
                  </div>
                ) : (
                  vaultFiles.map((file) => {
                    const isSelected = selectedLibraryFileIds.includes(file.id);
                    return (
                      <div
                        key={file.id}
                        onClick={() => handleToggleLibraryFile(file.id)}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer select-none ${isSelected
                          ? "bg-blue-600/10 border-blue-500/50 text-white"
                          : "bg-zinc-850/45 border-zinc-800/60 hover:bg-zinc-800/40 hover:border-zinc-750 text-zinc-300"
                          }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? "bg-blue-600/20 text-blue-400" : "bg-zinc-800 text-zinc-400"
                            }`}>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
                            </svg>
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="font-medium text-xs truncate max-w-[280px]">{file.fileName}</span>
                            <span className="text-[10px] text-zinc-500 font-mono mt-0.5">
                              {((file.fileSize || 0) / (1024 * 1024)).toFixed(2)} MB • {new Date(file.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Checkbox */}
                        <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors shrink-0 ${isSelected ? "bg-blue-600 border-blue-500 text-white" : "border-zinc-700"
                          }`}>
                          {isSelected && (
                            <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              <div className="px-5 py-4 border-t border-zinc-850 flex items-center justify-end bg-zinc-900/60">
                <button
                  onClick={() => setLibraryModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-colors cursor-pointer"
                >
                  Done ({selectedLibraryFileIds.length} Selected)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
