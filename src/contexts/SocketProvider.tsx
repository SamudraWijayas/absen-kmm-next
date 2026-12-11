"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import { Socket } from "socket.io-client";
import { getSession } from "next-auth/react";
import { getSocket } from "@/libs/socket";

/* ===============================
   TYPES
================================= */

export interface Attachment {
  id: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number;
}

export interface Sender {
  id: number;
  nama: string;
}

export interface Message {
  id: string;
  content: string | null;
  senderId: number;
  conversationId: string;
  createdAt: string;
  sender: Sender;
  attachments: Attachment[];
}

interface OnlineUsersListPayload {
  users: number[];
}

interface UserOnlineOfflinePayload {
  userId: number;
}

interface TypingPayload {
  conversationId: string;
  userId: number;
  isTyping: boolean;
}

interface SendMessagePayload {
  content: string | null;
  conversationId: string;
  attachments?: {
    fileUrl: string;
    fileName: string;
    fileType: string;
    fileSize: number;
  }[];
}

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  onlineUsers: Set<number>;
  typingUsers: Record<string, Set<number>>;
  joinRoom: (conversationId: string) => void;
  leaveRoom: (conversationId: string) => void;
  sendMessage: (data: SendMessagePayload) => void;
  startTyping: (conversationId: string) => void;
  stopTyping: (conversationId: string) => void;
  markAsRead: (conversationId: string) => void;
  deleteForMe: (messageId: number) => void;
  deleteForEveryone: (messageId: number) => void;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  onlineUsers: new Set(),
  typingUsers: {},
  joinRoom: () => {},
  leaveRoom: () => {},
  sendMessage: () => {},
  startTyping: () => {},
  stopTyping: () => {},
  markAsRead: () => {},
  deleteForMe: () => {},
  deleteForEveryone: () => {},
});

/* ===============================
   PROVIDER
================================= */

export const SocketProvider = ({
  children,
  userId,
}: {
  children: React.ReactNode;
  userId: number | null;
}) => {
  const socket = getSocket();

  const [isConnected, setIsConnected] = useState<boolean>(socket.connected);
  const [onlineUsersState, setOnlineUsersState] = useState<Set<number>>(
    new Set(),
  );
  const [typingUsers, setTypingUsers] = useState<Record<string, Set<number>>>(
    {},
  );

  const onlineUsers = useMemo(() => {
    if (userId && isConnected) {
      const copy = new Set(onlineUsersState);
      copy.add(userId);
      return copy;
    }
    return onlineUsersState;
  }, [userId, isConnected, onlineUsersState]);

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    const handleConnect = () => {
      setIsConnected(true);
      socket.emit("register_user");
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleOnlineUsersList = ({ users }: OnlineUsersListPayload) => {
      setOnlineUsersState(new Set(users));
    };

    const handleUserOnline = ({ userId: onlineId }: UserOnlineOfflinePayload) => {
      setOnlineUsersState((prev) => new Set(prev).add(onlineId));
    };

    const handleUserOffline = ({ userId: offlineId }: UserOnlineOfflinePayload) => {
      setOnlineUsersState((prev) => {
        const copy = new Set(prev);
        copy.delete(offlineId);
        return copy;
      });
      setTypingUsers((prev) => {
        const next: Record<string, Set<number>> = {};
        let changed = false;
        for (const [convId, set] of Object.entries(prev)) {
          if (set.has(offlineId)) {
            const copy = new Set(set);
            copy.delete(offlineId);
            next[convId] = copy;
            changed = true;
          } else {
            next[convId] = set;
          }
        }
        return changed ? next : prev;
      });
    };

    const handleUserTyping = (data: TypingPayload) => {
      setTypingUsers((prev) => {
        const nextSet = new Set(prev[data.conversationId] ?? []);
        if (data.isTyping) {
          nextSet.add(data.userId);
        } else {
          nextSet.delete(data.userId);
        }
        return {
          ...prev,
          [data.conversationId]: nextSet,
        };
      });
    };

    const handleReceiveMessage = (message: Message) => {
      if (!message?.conversationId || !message?.senderId) return;
      setTypingUsers((prev) => {
        const currentSet = prev[message.conversationId];
        if (!currentSet || !currentSet.has(message.senderId)) return prev;
        const nextSet = new Set(currentSet);
        nextSet.delete(message.senderId);
        return {
          ...prev,
          [message.conversationId]: nextSet,
        };
      });
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("online_users_list", handleOnlineUsersList);
    socket.on("user_online", handleUserOnline);
    socket.on("user_offline", handleUserOffline);
    socket.on("user_typing", handleUserTyping);
    socket.on("receive_message", handleReceiveMessage);

    (async () => {
      const session = await getSession();
      if (cancelled || !session?.accessToken) return;
      socket.auth = { token: session.accessToken };
      if (socket.connected) {
        handleConnect();
      } else {
        socket.connect();
      }
    })();

    return () => {
      cancelled = true;
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("online_users_list", handleOnlineUsersList);
      socket.off("user_online", handleUserOnline);
      socket.off("user_offline", handleUserOffline);
      socket.off("user_typing", handleUserTyping);
      socket.off("receive_message", handleReceiveMessage);
      socket.disconnect();
    };
  }, [userId, socket]);

  // SOCKET ACTIONS
  const joinRoom = useCallback(
    (conversationId: string) => socket.emit("join_room", conversationId),
    [socket],
  );

  const leaveRoom = useCallback(
    (conversationId: string) => socket.emit("leave_room", conversationId),
    [socket],
  );

  const sendMessage = useCallback(
    (data: SendMessagePayload) => socket.emit("send_message", data),
    [socket],
  );

  const startTyping = useCallback(
    (conversationId: string) => socket.emit("typing_start", { conversationId }),
    [socket],
  );

  const stopTyping = useCallback(
    (conversationId: string) => socket.emit("typing_stop", { conversationId }),
    [socket],
  );

  const markAsRead = useCallback(
    (conversationId: string) => socket.emit("mark_read", { conversationId }),
    [socket],
  );

  const deleteForMe = useCallback(
    (messageId: number) => socket.emit("delete_for_me", { messageId }),
    [socket],
  );

  const deleteForEveryone = useCallback(
    (messageId: number) => socket.emit("delete_for_everyone", { messageId }),
    [socket],
  );

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        onlineUsers,
        typingUsers,
        joinRoom,
        leaveRoom,
        sendMessage,
        startTyping,
        stopTyping,
        markAsRead,
        deleteForMe,
        deleteForEveryone,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
