import api from "./client";

export interface ChatItem {
    id: string;
    userId: string;
    title: string;
    summary: string | null;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
}

export interface FileItem {
    id: string;
    userId: string;
    chatId?: string;
    fileName: string;
    fileUrl: string;
    mimeType: string;
    fileSize: number;
    status: string;
    createdAt: string;
}

export interface ToolData {
    type: string;   // e.g. "bmi_calculator"
    data: any;
}

export interface MessageItem {
    id: string;
    chatId: string;
    role: "user" | "assistant";
    content: string;
    citations?: any;
    createdAt: string;
    files?: FileItem[];
    toolData?: ToolData;   // populated for tool-backed responses
}

export interface GetChatsResponse {
    success: boolean;
    data: {
        chats: ChatItem[];
        nextCursor: string | null;
        hasMore: boolean;
    };
}

export interface GetMessagesResponse {
    success: boolean;
    data: MessageItem[];
}

export interface SendMessageResponse {
    answer: string;
}

export const createNewChat = async (): Promise<{ success: boolean, data: ChatItem }> => {
    const res = await api.post('/chats/new/chat');
    return res.data;
};

export const getUserChats = async (cursor?: string, limit?: number): Promise<GetChatsResponse> => {
    const res = await api.get('/chats/recents', {
        params: { cursor, limit }
    });
    return res.data;
};

export const getChatMessages = async (chatId: string, limit?: number): Promise<GetMessagesResponse> => {
    const res = await api.get(`/messages/${chatId}`, {
        params: { limit }
    });
    return res.data;
};

export const sendMessage = async (
    chatId: string,
    message: string,
    files?: File[],
    existingFileIds?: string[]
): Promise<SendMessageResponse> => {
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
    const res = await api.post(`/messages/send/${chatId}`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
    return res.data;
};

export const renameChat = async (chatId: string, title: string): Promise<{ success: boolean; data: ChatItem }> => {
    const res = await api.patch(`/chats/rename/${chatId}`, { title });
    return res.data;
};

export const deleteChat = async (chatId: string): Promise<{ success: boolean; data: ChatItem }> => {
    const res = await api.delete(`/chats/delete/${chatId}`);
    return res.data;
};

export const getUserVaultFiles = async (): Promise<{ success: boolean; data: FileItem[] }> => {
    const res = await api.get("/chats/files/vault");
    return res.data;
};



