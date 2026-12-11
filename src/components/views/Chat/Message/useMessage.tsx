import { useCallback, useContext, useEffect, useRef, useState } from "react";
import chatService from "@/service/chat.service";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { IMessage, ISendMessage } from "@/types/Chat";
import { useSocket } from "@/contexts/SocketProvider";
import useProfile from "@/hooks/useProfile";
import { ToasterContext } from "@/contexts/ToasterContext";

const schema = yup.object().shape({
  content: yup.string().required("Please input message"),
});

const useMessage = (onJoined?: () => void) => {
  const params = useParams();
  const id = params?.id as string;
  const { dataProfile } = useProfile();
  const currentUserId = dataProfile?.id;
  const queryClient = useQueryClient();
  const { setToaster } = useContext(ToasterContext);

  const {
    socket,
    isConnected,
    deleteForMe: socketDeleteForMe,
    deleteForEveryone: socketDeleteForEveryone,
    startTyping,
    stopTyping,
    typingUsers,
    onlineUsers,
  } = useSocket();
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const onJoinedRef = useRef(onJoined);
  onJoinedRef.current = onJoined;

  // ================= GET MESSAGES =================
  const getMessages = async () => {
    const res = await chatService.getMessage(id);
    return res.data;
  };

  const {
    data: dataMessage,
    isLoading: isLoadingMessage,
    refetch: refetchMessage,
  } = useQuery({
    queryKey: ["messages", id],
    queryFn: getMessages,
    enabled: !!id,
  });

  // ================= GET CONVERSATION =================
  const getConversation = async () => {
    const res = await chatService.getConversation(id);
    return res.data.data;
  };

  const {
    data: dataConversation,
    isLoading: isLoadingConversation,
    isRefetching: isRefetchingConversation,
    refetch: refetchConversation,
  } = useQuery({
    queryKey: ["Conversations", id],
    queryFn: getConversation,
    enabled: !!id,
  });

  // ================= REACT HOOK FORM =================
  const {
    control,
    handleSubmit: handleSubmitForm,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { content: "" },
  });

  const handleSendMessage = async (data: ISendMessage) => {
    if (!id) return;

    if (socket && isConnected && socket.connected) {
      socket.emit("send_message", {
        ...data,
        conversationId: id,
      });
      stopTyping(id);
      reset();
      return;
    }

    // Fallback ke REST API jika socket sedang terputus
    try {
      await chatService.sendMessage({
        ...data,
        conversationId: id,
      });
      reset();
      refetchMessage();
      queryClient.invalidateQueries({ queryKey: ["ChatList"] });
    } catch (error: any) {
      setToaster({
        type: "error",
        message:
          error?.response?.data?.meta?.message ||
          "Koneksi terputus, gagal mengirim pesan",
      });
    }
  };

  // ================= MARK AS READ =================
  const markAsRead = useCallback(async () => {
    if (!id || !currentUserId) return;
    try {
      await chatService.markAsRead(id);
      if (socket && socket.connected) {
        socket.emit("mark_read", { conversationId: id, userId: currentUserId });
      }
      queryClient.invalidateQueries({ queryKey: ["ChatList"] });
    } catch (error) {
      console.error("Mark as read error:", error);
    }
  }, [id, currentUserId, socket, queryClient]);

  // ================= SOCKET LISTENER =================
  useEffect(() => {
    if (!socket || !id || !currentUserId) return;

    const handleReceiveMessage = (msg: IMessage & { conversationId?: string }) => {
      if (msg.conversationId && String(msg.conversationId) !== String(id)) {
        return;
      }

      queryClient.setQueryData<{ data: IMessage[] }>(
        ["messages", id],
        (old) => {
          const existing = old?.data ?? [];
          if (existing.some((m) => m.id === msg.id)) {
            return old ?? { data: existing };
          }
          return { data: [...existing, msg] };
        },
      );

      queryClient.invalidateQueries({ queryKey: ["ChatList"] });
    };

    const handleDeletedForMe = ({
      messageId,
      userId,
    }: {
      messageId: number;
      userId: number;
    }) => {
      if (userId === currentUserId) {
        queryClient.setQueryData<{ data: IMessage[] }>(
          ["messages", id],
          (old) => ({
            data: old?.data?.filter((m) => m.id !== messageId) ?? [],
          }),
        );
      }
    };

    const handleDeletedForEveryone = ({ messageId }: { messageId: number }) => {
      queryClient.setQueryData<{ data: IMessage[] }>(
        ["messages", id],
        (old) => ({
          data:
            old?.data?.map((m) =>
              m.id === messageId
                ? { ...m, isDeleted: true, content: "" }
                : m,
            ) ?? [],
        }),
      );
    };

    const handleMessageError = ({ message }: { message?: string }) => {
      setToaster({
        type: "error",
        message: message || "Gagal mengirim pesan",
      });
    };

    const handleMessagesRead = ({
      conversationId: readConvId,
      userId: readerId,
    }: {
      conversationId: string;
      userId: number;
    }) => {
      if (String(readConvId) !== String(id)) return;
      if (Number(readerId) === Number(currentUserId)) return;

      queryClient.setQueryData<{
        data: (IMessage & { reads?: { mumiId: number }[] })[];
      }>(["messages", id], (old) => {
        if (!old?.data) return old;
        return {
          data: old.data.map((m) => {
            if (Number(m.senderId) === Number(readerId)) return m;
            const currentReads: { mumiId: number }[] = Array.isArray(m.reads)
              ? m.reads
              : [];
            if (
              currentReads.some(
                (r: { mumiId: number }) => Number(r.mumiId) === Number(readerId),
              )
            ) {
              return m;
            }
            return {
              ...m,
              reads: [...currentReads, { mumiId: Number(readerId) }],
            };
          }),
        };
      });

      queryClient.invalidateQueries({ queryKey: ["ChatList"] });
    };

    socket.on("receive_message", handleReceiveMessage);
    socket.on("message_deleted_for_me", handleDeletedForMe);
    socket.on("message_deleted_for_everyone", handleDeletedForEveryone);
    socket.on("message_error", handleMessageError);
    socket.on("messages_read", handleMessagesRead);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
      socket.off("message_deleted_for_me", handleDeletedForMe);
      socket.off("message_deleted_for_everyone", handleDeletedForEveryone);
      socket.off("message_error", handleMessageError);
      socket.off("messages_read", handleMessagesRead);
    };
  }, [socket, id, currentUserId, queryClient, setToaster]);

  useEffect(() => {
    if (!socket || !id) return;

    const joinRoom = () => {
      socket.emit("join_room", id);
      onJoinedRef.current?.();
    };

    if (socket.connected) {
      joinRoom();
    }

    socket.on("connect", joinRoom);

    return () => {
      socket.off("connect", joinRoom);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      stopTyping(id);
      if (socket.connected) {
        socket.emit("leave_room", id);
      }
    };
  }, [socket, id, stopTyping]);

  const handleTyping = () => {
    if (!id) return;

    startTyping(id);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      stopTyping(id);
    }, 1500);
  };

  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);

  const toggleDropdown = (messageId: number) => {
    if (activeDropdownId === messageId) setActiveDropdownId(null);
    else setActiveDropdownId(messageId);
  };

  // delete -----------------------------------

  const handleDeleteForMe = (messageId: number) => {
    socketDeleteForMe(messageId);
    setActiveDropdownId(null);
  };

  const handleDeleteForEveryone = (messageId: number) => {
    socketDeleteForEveryone(messageId);
    setActiveDropdownId(null);
  };

  return {
    dataMessage,
    isLoadingMessage,
    dataConversation,
    isLoadingConversation,
    isRefetchingConversation,
    refetchConversation,
    control,
    handleSubmitForm,
    handleSendMessage,
    markAsRead,
    typingUsers,
    handleTyping,
    onlineUsers,

    toggleDropdown,
    activeDropdownId,
    handleDeleteForMe,
    handleDeleteForEveryone,
  };
};

export default useMessage;
