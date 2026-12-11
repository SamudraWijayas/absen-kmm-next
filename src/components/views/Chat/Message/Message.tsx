"use client";

import React, { useRef, useEffect, useMemo, Fragment, useState } from "react";
import useMessage from "./useMessage";
import Image from "next/image";
import { Button } from "@heroui/react";
import {
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  EllipsisVertical,
  SendHorizontal,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { useParams, useRouter } from "next/navigation";
import { Controller } from "react-hook-form";
import useProfile from "@/hooks/useProfile";
import Emoji from "@/components/ui/Emoji/Emoji";
import Setting from "./Setting/Setting";
import { chatThemes } from "../../constants/chatThemes";
import { motion, AnimatePresence } from "framer-motion";
import BottomSheet from "@/components/ui/BottomSheet/BottomSheet";
import { ToasterStandalone } from "@/components/ui/Toaster/Toaster";
import Link from "next/link";

interface Props {
  initialTheme: string;
}

interface IMessage {
  id: number;
  conversationId: string;
  senderId: number;
  content: string;
  createdAt: string;
  isDeleted: boolean;
  sender: {
    id: number;
    nama: string;
    foto: string;
  };
  reads: { mumiId: number }[]; // ini penting, untuk status sudah dibaca
}

interface IParticipant {
  mumiId: number;
  mumi: {
    id: number;
    nama: string;
    foto: string;
  };
}

interface IConversation {
  id: string;
  image: string;
  isGroup: boolean;
  name: string | null;
  participants: IParticipant[];
  createdById: number;
}

const Message = ({ initialTheme }: Props) => {
  const { dataProfile } = useProfile();
  const currentUserId = dataProfile?.id;
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [activeTheme, setActiveTheme] = useState(initialTheme);
  const [showToast, setShowToast] = useState(false);
  const [deletedMessages, setDeletedMessages] = useState<Set<number>>(
    new Set(),
  );
  const handleDeleteForEveryoneWrapper = (msgId: number) => {
    handleDeleteForEveryone(msgId); // panggil API / update DB
    setDeletedMessages((prev) => new Set(prev).add(msgId)); // simpan di frontend
  };

  useEffect(() => {
    document.cookie = `chatTheme=${activeTheme}; path=/; max-age=31536000`;
  }, [activeTheme]);

  const currentTheme = chatThemes[activeTheme];
  const handleJoined = () => {
    setShowToast(true);
  };
  const {
    dataMessage,
    isLoadingMessage,
    dataConversation,
    control,
    refetchConversation,
    handleSubmitForm,
    handleSendMessage,
    markAsRead,
    typingUsers,
    handleTyping,
    onlineUsers,

    toggleDropdown,
    handleDeleteForMe,
    handleDeleteForEveryone,
    activeDropdownId,
  } = useMessage(handleJoined);

  const closeDropdown = () => toggleDropdown(-1); // atau id "kosong" yang tidak mungkin ada
  const params = useParams();
  const id = params?.id as string; // conversationId

  // ====================== USERS TYPING ======================
  // const usersTyping = typingUsers[id]
  //   ? Array.from(typingUsers[id]).filter((userId) => userId !== currentUserId)
  //   : [];

  const usersTyping = useMemo(() => {
    if (!typingUsers[id]) return [];
    return Array.from(typingUsers[id]).filter(
      (userId) => userId !== currentUserId,
    );
  }, [typingUsers, id, currentUserId]);
  // useTypingSound(usersTyping);

  const messages = useMemo(() => dataMessage?.data ?? [], [dataMessage?.data]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const lastMarkedMsgIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!currentUserId || !messages.length) return;
    const lastMsg = messages[messages.length - 1];
    if (!lastMsg?.id || lastMarkedMsgIdRef.current === lastMsg.id) return;

    const isInitialLoad = lastMarkedMsgIdRef.current === null;
    lastMarkedMsgIdRef.current = lastMsg.id;
    if (isInitialLoad || Number(lastMsg.senderId) !== Number(currentUserId)) {
      markAsRead(); // tandai semua message sudah dibaca
    }
  }, [currentUserId, messages, markAsRead]);

  // scroll ke bawah setiap update message
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, usersTyping]);

  const conversation = dataConversation as IConversation | undefined;

  const otherUser = conversation?.participants.find(
    (p) => p.mumiId !== currentUserId,
  );

  const userId = otherUser?.mumi.id;
  const isOnline = userId != null && onlineUsers.has(userId);

  const chatName = conversation?.isGroup
    ? (conversation.name ?? "")
    : (otherUser?.mumi.nama ?? "");

  const photoPath = conversation?.isGroup
    ? conversation.image
    : otherUser?.mumi.foto;

  const photoSrc =
    photoPath && photoPath.startsWith("http")
      ? photoPath
      : photoPath
        ? `${photoPath}`
        : "/profil.jpg";

  const truncateText = (text: string, max: number) => {
    if (text.length <= max) return text;
    return text.slice(0, max) + "...";
  };

  const formatDateSeparator = (dateString: string) => {
    const date = new Date(dateString);

    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const isDifferentDay = (current: string, previous?: string) => {
    if (!previous) return true;

    const currDate = new Date(current);
    const prevDate = new Date(previous);

    return (
      currDate.getFullYear() !== prevDate.getFullYear() ||
      currDate.getMonth() !== prevDate.getMonth() ||
      currDate.getDate() !== prevDate.getDate()
    );
  };

  // Untuk mobile long press
  const longPressTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleLongPressStart = (messageId: number) => {
    longPressTimeout.current = setTimeout(() => {
      toggleDropdown(messageId);
    }, 500); // tahan 500ms
  };

  const handleLongPressEnd = () => {
    if (longPressTimeout.current) {
      clearTimeout(longPressTimeout.current);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (activeDropdownId) {
        const dropdown = document.getElementById(
          `dropdown-${activeDropdownId}`,
        );
        if (dropdown && !dropdown.contains(e.target as Node)) {
          closeDropdown(); // pakai -1 sebagai "tidak ada"
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [activeDropdownId, closeDropdown]);
  return (
    <Fragment>
      <div className="fixed top-0 left-0 right-0 z-50 backdrop-blur-sm bg-white/70 dark:bg-black/70  dark:border-gray-700 p-4 flex flex-col gap-2 md:gap-4">
        {/* Title */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/chat"
              className="flex items-center gap-2 text-sm font-medium hover:opacity-80 transition cursor-pointer"
            >
              <ChevronLeft size={23} />
            </Link>
            <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200">
              <Image
                src={photoSrc}
                alt={chatName}
                width={40}
                height={40}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                {truncateText(chatName, 15)}
              </h1>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                {usersTyping.length > 0
                  ? "Mengetik..."
                  : isOnline
                    ? "Online"
                    : ""}
              </p>
            </div>
          </div>

          {/* Dropdown Menu */}
          <Button
            isIconOnly
            size="sm"
            variant="light"
            onPress={() => setOpen(true)}
            className="hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <EllipsisVertical className="text-gray-700 dark:text-gray-300" />
          </Button>
        </div>
      </div>
      <div
        className={cn(
          "px-4 pt-17.5 h-dvh bg-white dark:bg-black/10",
          currentTheme.background,
        )}
      >
        <div>
          {isLoadingMessage ? (
            <div className="flex flex-col space-y-3 py-4 overflow-y-auto max-h-screen">
              {Array.from({ length: 5 }).map((_, idx) => {
                const isCurrentUser = idx % 2 === 0; // simulasi kiri/kanan
                return (
                  <div
                    key={idx}
                    className={`flex ${isCurrentUser ? "justify-end" : "justify-start"} items-end gap-2`}
                  >
                    {!isCurrentUser && (
                      <div className="w-8 h-8 rounded-full bg-gray-400 animate-pulse" />
                    )}

                    <div
                      className={cn(
                        "rounded-2xl p-3 max-w-[70%] animate-pulse",
                        isCurrentUser
                          ? "bg-blue-600/70 dark:bg-blue-700/70 rounded-br-none"
                          : "bg-blue-400/70 dark:bg-blue-500/70 rounded-bl-none",
                      )}
                    >
                      <div className="h-4 w-32 mb-2 rounded-md bg-blue-500/50 dark:bg-blue-600/50" />
                      <div className="h-3 w-24 rounded-md bg-blue-500/50 dark:bg-blue-600/50" />
                    </div>

                    {isCurrentUser && (
                      <div className="w-8 h-8 rounded-full bg-gray-400 animate-pulse" />
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <AnimatePresence initial={false}>
              <div
                ref={scrollRef}
                className="flex flex-col space-y-3 pt-4 lg:pb-15 pb-15 overflow-y-auto h-[calc(100vh-5rem)] scrollbar-hide "
              >
                {messages.map((msg: IMessage, index: number) => {
                  const previousMessage = messages[index - 1];
                  const showDateSeparator = isDifferentDay(
                    msg.createdAt,
                    previousMessage?.createdAt,
                  );

                  const isCurrentUser = msg.senderId === currentUserId;

                  const date = new Date(msg.createdAt);

                  const time = date.toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                    timeZone: "Asia/Jakarta",
                  });

                  return (
                    <React.Fragment key={`${msg.id}-${index}`}>
                      {showDateSeparator && (
                        <div className="flex justify-center my-4">
                          <span className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs px-4 py-1 rounded-full">
                            {formatDateSeparator(msg.createdAt)}
                          </span>
                        </div>
                      )}

                      <motion.div
                        layout
                        initial={{
                          opacity: 0,
                          y: 10,
                          x: isCurrentUser ? 50 : -50,
                          scale: 0.95,
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          x: 0,
                          scale: 1,
                        }}
                        exit={{
                          opacity: 0,
                          scale: 0.9,
                        }}
                        transition={{
                          duration: 0.25,
                          ease: "easeOut",
                        }}
                        className={`flex items-end gap-2 ${
                          isCurrentUser ? "justify-end" : "justify-start"
                        }`}
                      >
                        {/* Avatar kiri */}
                        {!isCurrentUser && (
                          <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-400">
                            <Image
                              src={
                                msg.sender.foto
                                  ? `${msg.sender.foto}`
                                  : "/profil.jpg"
                              }
                              alt={msg.sender.nama}
                              width={32}
                              height={32}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        {/* Chat bubble wrapper */}
                        <motion.div
                          layout
                          whileTap={{ scale: 0.96 }}
                          className={cn(
                            "max-w-[70%] px-4 py-2 rounded-2xl shadow wrap-break-words relative group", // ⬅️ tambahkan 'group'
                            isCurrentUser
                              ? `${currentTheme.bubbleMe} rounded-br-none`
                              : `${currentTheme.bubbleOther} rounded-bl-none`,
                          )}
                          onTouchStart={() =>
                            isCurrentUser && handleLongPressStart(msg.id)
                          }
                          onTouchEnd={handleLongPressEnd}
                          onMouseLeave={handleLongPressEnd}
                        >
                          {!isCurrentUser && (
                            <div className="text-xs font-medium text-gray-500 mb-1">
                              {msg.sender.nama}
                            </div>
                          )}
                          {activeDropdownId === msg.id && (
                            <div
                              id={`dropdown-${msg.id}`}
                              className="absolute right-0 w-46 p-2 bg-white rounded-xl dark:bg-gray-800 shadow-md  z-50 border border-gray-200 dark:border-gray-700"
                            >
                              <button
                                onClick={() => handleDeleteForMe(msg.id)}
                                className="w-full text-left px-2 py-2  hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-black"
                              >
                                Delete for me
                              </button>
                              <button
                                onClick={() => handleDeleteForEveryone(msg.id)}
                                className="w-full text-left px-2 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-black"
                              >
                                Delete for everyone
                              </button>
                            </div>
                          )}
                          <div
                            className={
                              msg.isDeleted ? "italic text-gray-400" : ""
                            }
                          >
                            {msg.isDeleted
                              ? "Pesan telah dihapus"
                              : msg.content}
                          </div>
                          <div className="flex justify-end items-center mt-1 gap-1 text-xs">
                            <span
                              className={
                                isCurrentUser
                                  ? "text-white/80"
                                  : "text-gray-400"
                              }
                            >
                              {time}
                            </span>
                            {isCurrentUser && (
                              <span
                                className={cn(
                                  "text-xs",
                                  msg.reads && msg.reads.length > 0
                                    ? "text-blue-400"
                                    : "text-gray-400",
                                )}
                                title={
                                  msg.reads && msg.reads.length > 0
                                    ? "Sudah dibaca"
                                    : "Belum dibaca"
                                }
                              >
                                {msg.reads && msg.reads.length > 0 ? (
                                  <CheckCheck size={14} />
                                ) : (
                                  <Check size={14} />
                                )}
                              </span>
                            )}
                          </div>

                          {/* Desktop dropdown button, muncul hanya saat hover */}
                          {isCurrentUser && (
                            <button
                              onClick={() => toggleDropdown(msg.id)}
                              className={cn(
                                "absolute top-1 right-1 p-1 text-gray-400 hover:text-gray-700 opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 ease-out",
                                currentTheme.bubbleMe,
                              )}
                            >
                              <ChevronDown />
                            </button>
                          )}

                          {/* Dropdown menu */}
                        </motion.div>

                        {/* Avatar kanan */}
                        {isCurrentUser && (
                          <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-400">
                            <Image
                              src={
                                msg.sender.foto
                                  ? `${msg.sender.foto}`
                                  : "/profil.jpg"
                              }
                              alt={msg.sender.nama}
                              width={32}
                              height={32}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                      </motion.div>
                    </React.Fragment>
                  );
                })}
                {usersTyping.length > 0 && (
                  <div className="flex px-4 pt-2">
                    <div
                      className={cn(
                        "bg-white dark:bg-zinc-800 px-4 py-2 rounded-2xl rounded-bl-sm shadow-sm max-w-20",
                        currentTheme.bubbleOther,
                      )}
                    >
                      <div className="flex items-center gap-1 h-4">
                        {[0, 1, 2].map((i) => (
                          <motion.span
                            key={i}
                            className="w-1.5 h-1.5 bg-gray-500 rounded-full"
                            animate={{ y: [0, -4, 0] }}
                            transition={{
                              duration: 0.6,
                              repeat: Infinity,
                              delay: i * 0.2,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </AnimatePresence>
          )}
        </div>
        <div className="fixed bottom-0 left-0 w-full">
          <div className="max-w-2xl mx-auto">
            <form
              onSubmit={handleSubmitForm(handleSendMessage)}
              className="flex gap-2 px-3 py-2"
            >
              <Controller
                name="content"
                control={control}
                render={({ field }) => (
                  <div
                    className={cn(
                      "flex items-center px-1 rounded-full h-12 flex-1 dark:bg-gray-900",
                      currentTheme.colorInput,
                    )}
                  >
                    {/* Emoji button */}
                    <div className="flex items-center justify-center h-12 w-12">
                      <Emoji
                        value={field.value}
                        onChange={field.onChange}
                        inputRef={inputRef}
                      />
                    </div>

                    {/* Input */}
                    <input
                      {...field}
                      ref={(e) => {
                        field.ref(e);
                        inputRef.current = e;
                      }}
                      onChange={(e) => {
                        field.onChange(e);
                        handleTyping(); // ⬅️ trigger typing
                      }}
                      placeholder="Ketik pesan"
                      className="flex-1 bg-transparent outline-none text-sm h-full"
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck={false}
                    />
                  </div>
                )}
              />

              {/* Submit button */}
              <button
                type="submit"
                className={cn(
                  "flex items-center justify-center rounded-full h-12 w-12 shrink-0",
                  currentTheme.color,
                )}
              >
                <SendHorizontal size={20} />
              </button>
            </form>
          </div>
        </div>
      </div>
      <ToasterStandalone
        type="success"
        message="Berhasil terhubung ke chat"
        show={showToast}
        onClose={() => setShowToast(false)}
      />
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title="Settings"
        snapPoints={[100]}
        initialHeight={98}
      >
        <Setting
          activeTheme={activeTheme}
          setActiveTheme={setActiveTheme}
          chatName={chatName}
          photoSrc={photoSrc}
          conversation={conversation?.isGroup}
          refetchConversation={refetchConversation}
          participants={conversation?.participants}
          createdById={conversation?.createdById}
        />
      </BottomSheet>
    </Fragment>
  );
};

export default Message;
