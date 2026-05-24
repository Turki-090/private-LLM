'use client';

import { useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import type { Message } from '@/lib/types';
import { MessageBubble } from './MessageBubble';
import { EmptyState } from './EmptyState';

type ChatMessagesProps = {
  messages: Message[];
  loading?: boolean;
  sending?: boolean;
  hasConversation: boolean;
};

export function ChatMessages({
  messages,
  loading,
  sending,
  hasConversation,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  if (!hasConversation) {
    return <EmptyState />;
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#a3a3a3]" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {messages.length === 0 && !sending ? (
        <div className="flex h-full items-center justify-center px-4">
          <p className="text-[#a3a3a3]">Send a message to start the conversation.</p>
        </div>
      ) : (
        <div className="pb-4">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          {sending && (
            <div className="flex items-center gap-2 px-4 py-6 text-sm text-[#a3a3a3] md:px-10">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Assistant is thinking...</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
