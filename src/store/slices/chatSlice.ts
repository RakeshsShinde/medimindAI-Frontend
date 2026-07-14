import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
    createNewChat,
    getUserChats,
    getChatMessages,
    renameChat,
    deleteChat,
    type ChatItem,
    type MessageItem,
    type ToolData,
} from "../../api/chat";
import { toast } from "sonner";

/* ── State shape ──────────────────────────────────────── */
interface ChatState {
    chats: ChatItem[];
    activeChatId: string | null;
    messages: Record<string, MessageItem[]>; // maps chatId -> messages array
    loading: boolean;
    messagesLoading: boolean;
    error: string | null;
    stagedFiles: File[];
    // pagination states 
    hasMore: boolean;
    nextCursor: string | null;
    loadingMore: boolean;
}

const initialState: ChatState = {
    chats: [],
    activeChatId: null,
    messages: {},
    loading: false,
    messagesLoading: false,
    error: null,
    stagedFiles: [],
    hasMore: false,
    nextCursor: null,
    loadingMore: false,
};

/* ── Async thunks ─────────────────────────────────────── */

export const createChatThunk = createAsyncThunk(
    "chat/createChat",
    async (_, { rejectWithValue }) => {
        try {
            const res = await createNewChat();
            return res.data; // ChatItem
        } catch (err: any) {
            return rejectWithValue(
                err.response?.data?.message ?? "Failed to create chat"
            );
        }
    }
);

export const fetchRecentChatsThunk = createAsyncThunk(
    "chat/fetchRecentChats",
    async (cursor: string | undefined, { rejectWithValue }) => {
        try {
            const res = await getUserChats(cursor);
            return {
                chats: res.data.chats,
                nextCursor: res.data.nextCursor,
                hasMore: res.data.hasMore,
                isFirstPage: !cursor,
            };
        } catch (err: any) {
            return rejectWithValue(
                err.response?.data?.message ?? "Failed to fetch recent chats"
            );
        }
    }
);

export const fetchChatMessagesThunk = createAsyncThunk(
    "chat/fetchChatMessages",
    async (chatId: string, { rejectWithValue }) => {
        try {
            const res = await getChatMessages(chatId);
            return { chatId, messages: res.data };
        } catch (err: any) {
            return rejectWithValue(
                err.response?.data?.message ?? "Failed to fetch chat messages"
            );
        }
    }
);

export const sendMessageThunk = createAsyncThunk(
    "chat/sendMessage",
    async (
        { chatId, message, files, existingFileIds }: { chatId: string; message: string; files?: File[]; existingFileIds?: string[] },
        { dispatch, rejectWithValue }
    ) => {
        try {
            const token = localStorage.getItem("accessToken");
            const headers: HeadersInit = {};
            if (token) {
                headers["Authorization"] = `Bearer ${token}`;
            }

            const formData = new FormData();
            formData.append("message", message);
            if (files) {
                files.forEach((file) => {
                    formData.append("files", file);
                });
            }
            if (existingFileIds && existingFileIds.length > 0) {
                formData.append("existingFileIds", JSON.stringify(existingFileIds));
            }

            // Initialize the stream message in Redux
            dispatch(initAssistantStreamMessage({ chatId }));

            const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
            const response = await fetch(`${baseURL}/messages/send/${chatId}`, {
                method: "POST",
                headers,
                body: formData,
                credentials: "include",
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.message || "Failed to send message");
            }

            const reader = response.body?.getReader();
            if (!reader) {
                throw new Error("No readable stream support");
            }

            const decoder = new TextDecoder();
            let buffer = "";
            let accumulatedAnswer = "";

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const parts = buffer.split("\n\n");
                buffer = parts.pop() || "";

                for (const part of parts) {
                    const line = part.trim();
                    if (!line) continue;
                    if (line.startsWith("data: ")) {
                        const dataStr = line.slice(6).trim();
                        if (dataStr === "[DONE]") {
                            break;
                        }
                        try {
                            const parsed = JSON.parse(dataStr);
                            if (parsed.error) {
                                throw new Error(parsed.error);
                            }
                            if (parsed.toolResult) {
                                dispatch(setStreamMessageToolData({ chatId, toolData: parsed.toolResult }));
                            }
                            if (parsed.text) {
                                accumulatedAnswer += parsed.text;
                                dispatch(updateStreamMessageContent({ chatId, content: accumulatedAnswer }));
                            }
                        } catch (e: any) {
                            if (e.message && e.message.includes("Failed")) {
                                throw e;
                            }
                        }
                    }
                }
            }

            return { chatId, answer: accumulatedAnswer };
        } catch (err: any) {
            return rejectWithValue(
                err.message ?? "Failed to send message"
            );
        }
    }
);

export const renameChatThunk = createAsyncThunk(
    "chat/renameChat",
    async ({ chatId, title }: { chatId: string; title: string }, { rejectWithValue }) => {
        try {
            const res = await renameChat(chatId, title);
            return res.data; // ChatItem
        } catch (err: any) {
            return rejectWithValue(
                err.response?.data?.message ?? "Failed to rename chat"
            );
        }
    }
);

export const deleteChatThunk = createAsyncThunk(
    "chat/deleteChat",
    async (chatId: string, { rejectWithValue }) => {
        try {
            const res = await deleteChat(chatId);
            return res.data; // ChatItem
        } catch (err: any) {
            return rejectWithValue(
                err.response?.data?.message ?? "Failed to delete chat"
            );
        }
    }
);

/* ── File validation and staging thunk ────────────────── */
export const validateAndStageFiles = (files: File[]) => (dispatch: any, getState: any) => {
    const allowedTypes = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    const allowedExtensions = [".pdf", ".docx"];
    const maxSize = 20 * 1024 * 1024; // 20MB
    const maxFiles = 5;

    const currentFiles = getState().chat.stagedFiles || [];
    const validatedFiles: File[] = [];

    for (const file of files) {
        const extension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
        const isValidMime = allowedTypes.includes(file.type);
        const isValidExt = allowedExtensions.includes(extension);

        if (!isValidMime && !isValidExt) {
            toast.error(`"${file.name}" is not supported. Only PDF and DOCX files are allowed.`);
            continue;
        }

        if (file.size > maxSize) {
            toast.error(`"${file.name}" exceeds the 20MB size limit.`);
            continue;
        }

        validatedFiles.push(file);
    }

    if (validatedFiles.length === 0) return;

    const currentCount = currentFiles.length;
    if (currentCount + validatedFiles.length > maxFiles) {
        toast.warning(`You can only upload up to ${maxFiles} files per message.`);
        const spaceLeft = maxFiles - currentCount;
        if (spaceLeft > 0) {
            dispatch(addStagedFiles(validatedFiles.slice(0, spaceLeft)));
        }
    } else {
        dispatch(addStagedFiles(validatedFiles));
    }
};

/* ── Slice ────────────────────────────────────────────── */
const chatSlice = createSlice({
    name: "chat",
    initialState,
    reducers: {
        /** Switch the active chat in the sidebar */
        setActiveChat(state, action: PayloadAction<string>) {
            state.activeChatId = action.payload;
        },
        /** Manually prepend a chat (used when loading existing chats later) */
        addChat(state, action: PayloadAction<ChatItem>) {
            state.chats.unshift(action.payload);
        },
        /** Replace full chat list (used when fetching all chats on mount) */
        setChats(state, action: PayloadAction<ChatItem[]>) {
            state.chats = action.payload;
        },
        /** Clear everything on logout */
        clearChats(state) {
            state.chats = [];
            state.activeChatId = null;
            state.messages = {};
            state.error = null;
            state.stagedFiles = [];
        },
        /** Add staged files */
        addStagedFiles(state, action: PayloadAction<File[]>) {
            const combined = [...state.stagedFiles, ...action.payload];
            state.stagedFiles = combined.slice(0, 5);
        },
        /** Remove staged file */
        removeStagedFile(state, action: PayloadAction<number>) {
            state.stagedFiles = state.stagedFiles.filter((_, i) => i !== action.payload);
        },
        /** Clear staged files */
        clearStagedFiles(state) {
            state.stagedFiles = [];
        },
        /** Initialize the temporary assistant message for streaming */
        initAssistantStreamMessage(state, action: PayloadAction<{ chatId: string }>) {
            const { chatId } = action.payload;
            if (!state.messages[chatId]) {
                state.messages[chatId] = [];
            }
            state.messages[chatId] = state.messages[chatId].filter(
                (m) => m.id !== "temp-assistant-loading"
            );
            state.messages[chatId].push({
                id: "temp-assistant-loading",
                chatId,
                role: "assistant",
                content: "",
                createdAt: new Date().toISOString(),
            });
        },
        /** Update the streaming message's content in real-time */
        updateStreamMessageContent(state, action: PayloadAction<{ chatId: string; content: string }>) {
            const { chatId, content } = action.payload;
            const msgs = state.messages[chatId];
            if (msgs) {
                const assistantMsg = msgs.find((m) => m.id === "temp-assistant-loading");
                if (assistantMsg) {
                    assistantMsg.content = content;
                }
            }
        },
        setStreamMessageToolData(state, action: PayloadAction<{ chatId: string; toolData: ToolData }>) {
            const { chatId, toolData } = action.payload;
            const msg = state.messages[chatId]?.find(m => m.id === "temp-assistant-loading");
            if (msg) msg.toolData = toolData;
        }
    },
    extraReducers: (builder) => {
        builder
            // createChatThunk
            .addCase(createChatThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createChatThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.chats.unshift(action.payload);      // new chat goes to top
                state.activeChatId = action.payload.id;   // auto-select it
                state.messages[action.payload.id] = [];    // initialize empty messages
            })
            .addCase(createChatThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // fetchRecentChatsThunk
            .addCase(fetchRecentChatsThunk.pending, (state, action) => {
                const isFirstPage = !action.meta.arg;
                if (isFirstPage) {
                    state.loading = true;
                } else {
                    state.loadingMore = true;
                }
                state.error = null;
            })
            .addCase(fetchRecentChatsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.loadingMore = false;

                const { chats: newChats, nextCursor, hasMore, isFirstPage } = action.payload;

                if (isFirstPage) {
                    state.chats = newChats;
                } else {
                    const existingIds = new Set(state.chats.map((c) => c.id));
                    const uniqueNewChats = newChats.filter((c) => !existingIds.has(c.id));
                    state.chats = [...state.chats, ...uniqueNewChats];
                }

                state.nextCursor = nextCursor;
                state.hasMore = hasMore;

                if (isFirstPage && newChats.length > 0 && !state.activeChatId) {
                    state.activeChatId = newChats[0].id;
                }
            })
            .addCase(fetchRecentChatsThunk.rejected, (state, action) => {
                state.loading = false;
                state.loadingMore = false;
                state.error = action.payload as string;
            })
            // fetchChatMessagesThunk
            .addCase(fetchChatMessagesThunk.pending, (state) => {
                state.messagesLoading = true;
                state.error = null;
            })
            .addCase(fetchChatMessagesThunk.fulfilled, (state, action) => {
                state.messagesLoading = false;
                state.messages[action.payload.chatId] = action.payload.messages;
            })
            .addCase(fetchChatMessagesThunk.rejected, (state, action) => {
                state.messagesLoading = false;
                state.error = action.payload as string;
            })
            // sendMessageThunk
            .addCase(sendMessageThunk.pending, (state, action) => {
                const { chatId, message } = action.meta.arg;
                if (!state.messages[chatId]) {
                    state.messages[chatId] = [];
                }
                state.messages[chatId].push({
                    id: "temp-user-" + Date.now(),
                    chatId,
                    role: "user",
                    content: message,
                    createdAt: new Date().toISOString(),
                });
                state.stagedFiles = []; // Clear staged files when sending
            })
            .addCase(sendMessageThunk.fulfilled, (state, action) => {
                const { chatId, answer } = action.payload;
                const msgs = state.messages[chatId];
                if (msgs) {
                    const index = msgs.findIndex((m) => m.id === "temp-assistant-loading");
                    // Grab any toolData stored on the temp message before replacing it
                    const toolData = index !== -1 ? msgs[index].toolData : undefined;
                    if (index !== -1) {
                        msgs[index] = {
                            id: "assistant-" + Date.now(),
                            chatId,
                            role: "assistant",
                            content: answer,
                            createdAt: new Date().toISOString(),
                            toolData,   // preserve structured tool result
                        };
                    } else {
                        msgs.push({
                            id: "assistant-" + Date.now(),
                            chatId,
                            role: "assistant",
                            content: answer,
                            createdAt: new Date().toISOString(),
                        });
                    }
                }
            })
            .addCase(sendMessageThunk.rejected, (state, action) => {
                const { chatId } = action.meta.arg;
                state.error = action.payload as string;
                if (state.messages[chatId]) {
                    state.messages[chatId] = state.messages[chatId].filter(
                        (msg) => !msg.id.startsWith("temp-user-") && msg.id !== "temp-assistant-loading"
                    );
                }
            })
            // renameChatThunk
            .addCase(renameChatThunk.fulfilled, (state, action) => {
                const updated = action.payload;
                const index = state.chats.findIndex((c) => c.id === updated.id);
                if (index !== -1) {
                    state.chats[index] = updated;
                }
            })
            // deleteChatThunk
            .addCase(deleteChatThunk.fulfilled, (state, action) => {
                const deletedId = action.payload.id;
                state.chats = state.chats.filter((c) => c.id !== deletedId);
                if (state.activeChatId === deletedId) {
                    state.activeChatId = state.chats.length > 0 ? state.chats[0].id : null;
                }
                delete state.messages[deletedId];
            });
    },
});

export const {
    setActiveChat,
    addChat,
    setChats,
    clearChats,
    addStagedFiles,
    removeStagedFile,
    clearStagedFiles,
    initAssistantStreamMessage,
    updateStreamMessageContent,
    setStreamMessageToolData,
} = chatSlice.actions;
export default chatSlice.reducer;

