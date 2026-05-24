'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiClientError } from '@/lib/api';
import { clearToken, getToken } from '@/lib/auth';
import type { Conversation, Message, User } from '@/lib/types';
import { Sidebar, SidebarToggle } from './Sidebar';
import { ChatMessages } from './ChatMessages';
import { MessageInput } from './MessageInput';
import { EmptyState } from './EmptyState';

export function ChatLayout() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMessages = useCallback(async (conversationId: string) => {
    setMessagesLoading(true);
    setError(null);

    try {
      const data = await api.getMessages(conversationId);
      setMessages(data);
    } catch (err) {
      setMessages([]);
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load messages',
      );
      if (err instanceof ApiClientError && err.statusCode === 401) {
        router.replace('/login');
      }
    } finally {
      setMessagesLoading(false);
    }
  }, [router]);

  useEffect(() => {
    async function init() {
      const token = getToken();
      if (!token) {
        router.replace('/login');
        return;
      }

      try {
        const [me, convs] = await Promise.all([api.me(), api.getConversations()]);
        setUser(me.user);
        setConversations(convs);
      } catch (err) {
        clearToken();
        router.replace('/login');
        return;
      } finally {
        setAuthLoading(false);
      }
    }

    void init();
  }, [router]);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }

    void loadMessages(selectedId);
  }, [selectedId, loadMessages]);

  async function handleNewChat() {
    setCreating(true);
    setError(null);

    try {
      const conversation = await api.createConversation({ title: 'New Chat' });
      setConversations((prev) => [conversation, ...prev]);
      setSelectedId(conversation.id);
      setMessages([]);
      setSidebarOpen(false);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to create conversation',
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    setError(null);

    try {
      await api.deleteConversation(id);
      setConversations((prev) => {
        const next = prev.filter((c) => c.id !== id);
        if (selectedId === id) {
          const nextSelected = next[0]?.id ?? null;
          setSelectedId(nextSelected);
          if (!nextSelected) {
            setMessages([]);
          }
        }
        return next;
      });
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to delete conversation',
      );
    }
  }

  async function handleSend(content: string, conversationId?: string) {
    const targetId = conversationId ?? selectedId;
    if (!targetId) return;

    setSending(true);
    setError(null);

    try {
      const response = await api.sendMessage(targetId, content);
      setMessages((prev) => [
        ...prev,
        response.userMessage,
        response.assistantMessage,
      ]);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? { ...c, updatedAt: response.assistantMessage.createdAt }
            : c,
        ),
      );
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to send message',
      );
    } finally {
      setSending(false);
    }
  }

  async function handleSendOrCreate(content: string) {
    if (selectedId) {
      await handleSend(content);
      return;
    }

    setCreating(true);
    setError(null);

    try {
      const conversation = await api.createConversation({ title: 'New Chat' });
      setConversations((prev) => [conversation, ...prev]);
      setSelectedId(conversation.id);
      setSidebarOpen(false);
      await handleSend(content, conversation.id);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to start conversation',
      );
    } finally {
      setCreating(false);
    }
  }

  function handleLogout() {
    clearToken();
    router.push('/login');
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#212121] text-[#a3a3a3]">
        Loading...
      </div>
    );
  }

  const showEmptyCenter = !selectedId;

  return (
    <div className="flex h-screen overflow-hidden bg-[#212121] text-[#ececec]">
      <Sidebar
        conversations={conversations}
        selectedId={selectedId}
        userName={user?.name}
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
        onSelect={setSelectedId}
        onNewChat={() => void handleNewChat()}
        onDelete={(id) => void handleDelete(id)}
        onLogout={handleLogout}
        creating={creating}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b border-[#3a3a3a]/50 px-4 py-3 md:px-6">
          <SidebarToggle onClick={() => setSidebarOpen(true)} />
          <h2 className="truncate text-sm font-medium text-[#ececec]">
            {selectedId
              ? conversations.find((c) => c.id === selectedId)?.title ?? 'Chat'
              : 'Private LLM Chat'}
          </h2>
        </header>

        {error && (
          <div className="mx-4 mt-3 rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400 md:mx-6">
            {error}
          </div>
        )}

        {showEmptyCenter ? (
          <div className="flex flex-1 flex-col">
            <EmptyState />
            <MessageInput
              onSend={handleSendOrCreate}
              disabled={creating}
              loading={creating || sending}
            />
          </div>
        ) : (
          <>
            <ChatMessages
              messages={messages}
              loading={messagesLoading}
              sending={sending}
              hasConversation={Boolean(selectedId)}
            />
            <MessageInput
              onSend={handleSend}
              disabled={!selectedId}
              loading={sending}
            />
          </>
        )}
      </main>
    </div>
  );
}
