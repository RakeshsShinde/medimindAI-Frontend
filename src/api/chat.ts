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

export interface MessageItem {
    id: string;
    chatId: string;
    role: "user" | "assistant";
    content: string;
    citations?: any;
    createdAt: string;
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
    files?: File[]
): Promise<SendMessageResponse> => {
    const formData = new FormData();
    formData.append("message", message);
    if (files) {
        files.forEach((file) => {
            formData.append("files", file);
        });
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



