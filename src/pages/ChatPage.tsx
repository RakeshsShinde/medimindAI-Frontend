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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [input, setInput] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const dragCounter = useRef(0);
  const bottomRef = useRef<HTMLDivElement>(null);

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
      dispatch(sendMessageThunk({ chatId, message: text, files: stagedFiles }));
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
        />
      </div>
    </div>
  );
}
