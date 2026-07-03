import { useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  createChatThunk,
  setActiveChat,
  renameChatThunk,
  deleteChatThunk,
  fetchRecentChatsThunk,
} from "@/store/slices/chatSlice";
import {
  Shield,
  PenSquare,
  MoreVertical,
  Edit2,
  Share2,
  Trash2,
  ChevronRight,
  User,
  Settings,
  Bell,
  CreditCard,
  LogOut,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getInitials } from "@/helpers";
import { toast } from "sonner";

interface ChatSidebarProps {
  isOpen: boolean;
  onLogout: () => void;
  isLoggingOut: boolean;
}

export default function ChatSidebar({ isOpen, onLogout, isLoggingOut }: ChatSidebarProps) {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { chats, activeChatId, loading: chatLoading, hasMore, loadingMore, nextCursor } = useAppSelector((s) => s.chat);
  const sentinelRef = useRef<HTMLDivElement>(null);
  // Modal State
  const [renameChatId, setRenameChatId] = useState<string | null>(null);
  const [renameTitleInput, setRenameTitleInput] = useState("");
  const [deleteChatId, setDeleteChatId] = useState<string | null>(null);
  const [deleteChatTitle, setDeleteChatTitle] = useState("");
  const [shareChatId, setShareChatId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"share" | "publish">("share");
  const [shareEmail, setShareEmail] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleNewChat = async () => {
    const result = await dispatch(createChatThunk());
    if (createChatThunk.rejected.match(result)) {
      toast.error("Failed to create new chat. Please try again.");
    }
  };

  const openRenameDialog = (chatId: string, currentTitle: string) => {
    setRenameChatId(chatId);
    setRenameTitleInput(currentTitle);
  };

  const submitRename = async () => {
    if (!renameChatId) return;
    const trimmed = renameTitleInput.trim();
    if (!trimmed) {
      toast.error("Title cannot be empty.");
      return;
    }
    setIsRenaming(true);
    try {
      await dispatch(renameChatThunk({ chatId: renameChatId, title: trimmed })).unwrap();
      toast.success("Conversation renamed successfully!");
      setRenameChatId(null);
    } catch (err: any) {
      toast.error(err || "Failed to rename conversation.");
    } finally {
      setIsRenaming(false);
    }
  };

  const handleShareChat = (chatId: string) => {
    const shareUrl = `${window.location.origin}/share/${chatId}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success("Share link copied to clipboard!");
  };

  const openDeleteDialog = (chatId: string, title: string) => {
    setDeleteChatId(chatId);
    setDeleteChatTitle(title);
  };

  const submitDelete = async () => {
    if (!deleteChatId) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteChatThunk(deleteChatId)).unwrap();
      toast.success("Conversation deleted successfully!");
      setDeleteChatId(null);
    } catch (err: any) {
      toast.error(err || "Failed to delete conversation.");
    } finally {
      setIsDeleting(false);
    }
  };

  console.log("nextCursor", nextCursor)


  // use observer for infinite loading
  useEffect(() => {
    if (!hasMore || loadingMore) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        dispatch(fetchRecentChatsThunk(nextCursor))
      }
    }, {
      threshold: 0.5
    })

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    return () => observer.disconnect();
  }, [dispatch, loadingMore, hasMore, nextCursor])

  return (
    <aside
      className={`flex flex-col shrink-0 bg-[#141414] border-r border-zinc-800/50 transition-all duration-300 ease-in-out ${isOpen ? "w-64" : "w-0 overflow-hidden"
        }`}
    >
      {/* Brand + New Chat */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-zinc-800/50">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-600/15 rounded-lg flex items-center justify-center border border-blue-500/20">
            <Shield className="w-3.5 h-3.5 text-blue-500" />
          </div>
          <span className="font-bold text-sm text-white tracking-tight">
            MediMind <span className="text-blue-500">AI</span>
          </span>
        </div>
        <button
          onClick={handleNewChat}
          disabled={chatLoading}
          className="w-7 h-7 cursor-pointer rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors disabled:opacity-40"
          title="New chat"
        >
          {chatLoading ? (
            <span className="w-3.5 h-3.5 rounded-full border-2 border-zinc-600 border-t-blue-500 animate-spin" />
          ) : (
            <PenSquare className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto py-3 px-2 scrollbar-thin scrollbar-thumb-zinc-800">
        <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider px-2 mb-2">
          Recent Chats
        </p>
        {chats.length === 0 ? (
          <p className="text-[11px] text-zinc-600 px-2 mt-1">No chats yet. Click ✏ to start.</p>
        ) : (
          <div className="space-y-0.5">
            {chats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => dispatch(setActiveChat(chat.id))}
                className={`cursor-pointer w-full flex items-center justify-between px-3 py-2 rounded-xl transition-all group ${activeChatId === chat.id
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"
                  }`}
              >
                <div className="flex-1 min-w-0 pr-2">
                  <p className="text-xs font-medium truncate">{chat.title}</p>
                  {chat.summary && (
                    <p className="text-[10px] text-zinc-600 group-hover:text-zinc-500 truncate mt-0.5">
                      {chat.summary}
                    </p>
                  )}
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="opacity-0 group-hover:opacity-100 hover:bg-zinc-700/50 w-6 h-6 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white transition-all shrink-0 cursor-pointer"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    sideOffset={4}
                    className="w-[140px] bg-[#1a1a1e] text-zinc-200 p-1.5 rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.5)] border border-zinc-800/80"
                  >
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        openRenameDialog(chat.id, chat.title);
                      }}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-zinc-800/70 focus:bg-zinc-800/70 focus:text-white cursor-pointer transition-colors"
                    >
                      <Edit2 className="w-3 h-3 text-zinc-400" /> Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        setShareChatId(chat.id);
                      }}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-zinc-800/70 focus:bg-zinc-800/70 focus:text-white cursor-pointer transition-colors"
                    >
                      <Share2 className="w-3 h-3 text-zinc-400" /> Share
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-zinc-800/60 my-1" />
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        openDeleteDialog(chat.id, chat.title);
                      }}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 focus:bg-rose-500/10 focus:text-rose-300 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3 h-3 shrink-0" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}

            {hasMore && (
              <div ref={sentinelRef} className="py-3 flex justify-center items-center">
                <span className="w-4 h-4 rounded-full border-2 border-zinc-700 border-t-blue-500 animate-spin" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sidebar user footer */}
      <div className="px-3 py-3 border-t border-zinc-800/50">
        <DropdownMenu>
          <DropdownMenuTrigger className="w-full outline-none">
            <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-zinc-800/60 transition-colors cursor-pointer group">
              <Avatar className="w-7 h-7 shrink-0">
                {user?.avatar && <AvatarImage src={user.avatar} alt={user?.email || "User"} />}
                <AvatarFallback className="bg-linear-to-br from-blue-600 to-indigo-700 text-white font-semibold text-[10px]">
                  {getInitials(user?.email || "")}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-xs font-semibold text-zinc-200 truncate leading-tight">
                  {user?.email?.split("@")[0] || "User"}
                </p>
                <p className="text-[10px] text-zinc-500 truncate">{user?.email}</p>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-400 shrink-0" />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="start"
            sideOffset={8}
            className="w-[220px] bg-[#1a1a1e] text-zinc-200 p-1.5 rounded-2xl shadow-[0_0_0_1px_rgba(255,255,255,0.07),0_8px_16px_rgba(0,0,0,0.5),0_24px_64px_rgba(0,0,0,0.7)] overflow-hidden"
          >
            <DropdownMenuItem
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800/70 focus:bg-zinc-800/70 focus:text-white cursor-pointer transition-colors text-sm"
              onClick={() => toast.info("Profile is under construction.")}
            >
              <User className="w-4 h-4 text-zinc-400 shrink-0" /> My Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800/70 focus:bg-zinc-800/70 focus:text-white cursor-pointer transition-colors text-sm"
              onClick={() => toast.info("Settings is under construction.")}
            >
              <Settings className="w-4 h-4 text-zinc-400 shrink-0" /> Settings
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800/70 focus:bg-zinc-800/70 focus:text-white cursor-pointer transition-colors text-sm"
              onClick={() => toast.info("Notifications is under construction.")}
            >
              <Bell className="w-4 h-4 text-zinc-400 shrink-0" />
              <span className="flex-1">Notifications</span>
              <span className="text-[9px] font-bold bg-blue-600 text-white px-1.5 py-0.5 rounded-full">
                3
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800/70 focus:bg-zinc-800/70 focus:text-white cursor-pointer transition-colors text-sm"
              onClick={() => toast.info("Billing is under construction.")}
            >
              <CreditCard className="w-4 h-4 text-zinc-400 shrink-0" /> Billing & Plan
              <ChevronRight className="w-3.5 h-3.5 text-zinc-600 ml-auto" />
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-zinc-800/60 my-1" />
            <DropdownMenuItem
              disabled={isLoggingOut}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 focus:bg-rose-500/10 focus:text-rose-300 cursor-pointer transition-colors text-sm disabled:opacity-40"
              onClick={onLogout}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {isLoggingOut ? "Signing out…" : "Sign Out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Rename Chat Dialog */}
      <Dialog open={renameChatId !== null} onOpenChange={(open) => !open && !isRenaming && setRenameChatId(null)}>
        <DialogContent className="bg-[#1e1e1e] border border-zinc-800 text-zinc-100 p-6 rounded-2xl w-full max-w-sm shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-white">Rename Chat</DialogTitle>
            <DialogDescription className="text-zinc-500 text-xs mt-1">
              Enter a new title for this chat.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <input
              type="text"
              value={renameTitleInput}
              onChange={(e) => setRenameTitleInput(e.target.value)}
              disabled={isRenaming}
              placeholder="Conversation title"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors disabled:opacity-50"
            />
          </div>
          <DialogFooter className="flex gap-2 justify-end pt-2 border-t border-zinc-800/80 -mx-6 -mb-6 p-4 bg-zinc-900/10">
            <button
              onClick={() => setRenameChatId(null)}
              disabled={isRenaming}
              className="flex items-center gap-1.5 border border-zinc-800 hover:bg-zinc-900 text-zinc-300 hover:text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={submitRename}
              disabled={isRenaming}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed min-w-[64px] flex items-center justify-center"
            >
              {isRenaming ? (
                <span className="w-3.5 h-3.5 rounded-full border-2 border-zinc-400 border-t-white animate-spin" />
              ) : (
                "Save"
              )}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteChatId !== null} onOpenChange={(open) => !open && !isDeleting && setDeleteChatId(null)}>
        <DialogContent className="bg-[#1e1e1e] border border-zinc-800 text-zinc-100 p-6 rounded-2xl w-full max-w-sm shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-white">Delete Chat</DialogTitle>
            <DialogDescription className="text-zinc-500 text-xs mt-1">
              Are you sure you want to delete <strong className="text-zinc-200">"{deleteChatTitle}"</strong>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 justify-end pt-4 border-t border-zinc-800/80 -mx-6 -mb-6 p-4 bg-zinc-900/10 mt-2">
            <button
              onClick={() => setDeleteChatId(null)}
              disabled={isDeleting}
              className="flex items-center gap-1.5 border border-zinc-800 hover:bg-zinc-900 text-zinc-300 hover:text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={submitDelete}
              disabled={isDeleting}
              className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed min-w-[70px] flex items-center justify-center"
            >
              {isDeleting ? (
                <span className="w-3.5 h-3.5 rounded-full border-2 border-zinc-400 border-t-white animate-spin" />
              ) : (
                "Delete"
              )}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Chat Dialog (Google Drive Style) */}
      <Dialog open={shareChatId !== null} onOpenChange={(open) => !open && setShareChatId(null)}>
        <DialogContent className="bg-[#1e1e1e] border border-zinc-800 text-zinc-100 p-6 rounded-2xl w-full max-w-md shadow-2xl">
          {/* Tabs header */}
          <div className="flex gap-4 border-b border-zinc-800/80 pb-2 mb-4 text-xs font-semibold">
            <button
              onClick={() => setActiveTab("share")}
              className={`pb-2 relative cursor-pointer outline-none transition-colors ${activeTab === "share" ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                }`}
            >
              Share
              {activeTab === "share" && (
                <span className="absolute bottom-[-9px] left-0 right-0 h-[2px] bg-blue-500 rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("publish")}
              className={`pb-2 relative cursor-pointer outline-none transition-colors ${activeTab === "publish" ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                }`}
            >
              Publish
              {activeTab === "publish" && (
                <span className="absolute bottom-[-9px] left-0 right-0 h-[2px] bg-blue-500 rounded-full" />
              )}
            </button>
          </div>

          {activeTab === "share" ? (
            <>
              {/* Add email input bar */}
              <div className="flex gap-2 mb-5">
                <input
                  type="text"
                  placeholder="Email or group, separated by commas"
                  value={shareEmail}
                  onChange={(e) => setShareEmail(e.target.value)}
                  className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
                <button
                  onClick={() => {
                    if (shareEmail.trim()) {
                      toast.success(`Invitation sent to ${shareEmail}`);
                      setShareEmail("");
                    }
                  }}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Share
                </button>
              </div>

              {/* Owner listing */}
              <div className="flex items-center justify-between py-1 mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-linear-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {user?.avatar ? (
                      <img src={user.avatar} className="w-full h-full rounded-full object-cover" alt="User" />
                    ) : (
                      getInitials(user?.email || "")
                    )}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-medium text-white">{user?.email?.split("@")[0] || "User"} (You)</p>
                    <p className="text-[10px] text-zinc-500">{user?.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-white cursor-pointer select-none">
                  <span>Full access</span>
                  <ChevronRight className="w-3.5 h-3.5 rotate-90 text-zinc-500" />
                </div>
              </div>

              {/* General Access section */}
              <div className="mb-6">
                <h4 className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-2.5 text-left">
                  General access
                </h4>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 shrink-0">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" strokeWidth="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" strokeWidth="2"></path>
                      </svg>
                    </div>
                    <div className="text-left">
                      <div className="flex items-center gap-1 text-xs font-medium text-white hover:text-zinc-200 cursor-pointer select-none">
                        <span>Only people invited</span>
                        <ChevronRight className="w-3 h-3 rotate-90 text-zinc-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="py-8 text-center text-zinc-500 text-xs">
              Publishing is currently disabled for this workspace.
            </div>
          )}

          {/* Footer controls */}
          <div className="flex items-center justify-between pt-4 border-t border-zinc-800/80">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-300 cursor-pointer select-none">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" strokeWidth="2"></circle>
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" strokeWidth="2"></path>
                <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="3" strokeLinecap="round"></line>
              </svg>
              <span>Learn about sharing</span>
            </div>
            <button
              onClick={() => {
                if (shareChatId) {
                  handleShareChat(shareChatId);
                }
              }}
              className="flex items-center gap-1.5 border border-zinc-800 hover:bg-zinc-900 text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
              </svg>
              Copy link
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
