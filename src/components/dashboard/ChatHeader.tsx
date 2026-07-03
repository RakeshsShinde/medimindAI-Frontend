import { useAppSelector } from "@/store";
import {
  ChevronLeft,
  MessageSquare,
  User,
  Settings,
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
import { getInitials } from "@/helpers";
import { toast } from "sonner";

interface ChatHeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}

export default function ChatHeader({
  sidebarOpen,
  onToggleSidebar,
  onLogout,
  isLoggingOut,
}: ChatHeaderProps) {
  const { user } = useAppSelector((s) => s.auth);
  const { chats, activeChatId } = useAppSelector((s) => s.chat);

  const activeChatTitle = chats.find((c) => c.id === activeChatId)?.title ?? "New Conversation";

  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/50 bg-[#0f0f0f] shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
        </button>
        <span className="text-sm font-semibold text-zinc-300 truncate">{activeChatTitle}</span>
      </div>

      {/* Right: avatar dropdown (compact) */}
      <DropdownMenu>
        <DropdownMenuTrigger className="outline-none">
          <Avatar className="w-8 h-8 cursor-pointer border border-zinc-800 hover:border-zinc-700 hover:scale-105 transition-all">
            {user?.avatar && <AvatarImage src={user.avatar} alt={user?.email || "User"} />}
            <AvatarFallback className="bg-linear-to-br from-blue-600 to-indigo-700 text-white font-bold text-xs">
              {getInitials(user?.email || "")}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={10}
          className="w-[220px] bg-[#1a1a1e] text-zinc-200 p-1.5 rounded-2xl shadow-[0_0_0_1px_rgba(255,255,255,0.07),0_8px_16px_rgba(0,0,0,0.5),0_24px_64px_rgba(0,0,0,0.7)] overflow-hidden"
        >
          <div className="flex items-center gap-2.5 px-3 py-2.5 mb-0.5">
            <Avatar className="w-8 h-8 shrink-0">
              {user?.avatar && <AvatarImage src={user.avatar} alt={user?.email || "User"} />}
              <AvatarFallback className="bg-linear-to-br from-blue-600 to-indigo-700 text-white font-semibold text-xs">
                {getInitials(user?.email || "")}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {user?.email?.split("@")[0] || "User"}
              </p>
              <p className="text-[10px] text-zinc-500 truncate mt-0.5">{user?.email}</p>
            </div>
          </div>
          <DropdownMenuSeparator className="bg-zinc-800/60 my-1" />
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
    </header>
  );
}
