'use client';

import { useRef, useState } from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

type MessageInputProps = {
  onSend: (content: string) => Promise<void>;
  disabled?: boolean;
  loading?: boolean;
};

export function MessageInput({ onSend, disabled, loading }: MessageInputProps) {
  const [content, setContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const canSend = content.trim().length > 0 && !disabled && !loading;

  async function handleSend() {
    const trimmed = content.trim();
    if (!trimmed || disabled || loading) return;

    setContent('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    await onSend(trimmed);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        void handleSend();
      }
    }
  }

  return (
    <div className="border-t border-[#3a3a3a]/50 bg-[#212121] px-4 pb-6 pt-4">
      <div className="mx-auto max-w-3xl">
        <div className="relative flex items-end gap-2 rounded-2xl border border-[#3a3a3a] bg-[#2f2f2f] px-2 py-2 shadow-sm">
          <Textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message..."
            rows={1}
            disabled={disabled || loading}
            className="min-h-[44px] max-h-[200px] flex-1 resize-none border-0 bg-transparent px-2 py-2.5 focus-visible:ring-0"
          />
          <Button
            type="button"
            size="icon"
            onClick={() => void handleSend()}
            disabled={!canSend}
            className="mb-1 h-9 w-9 shrink-0 rounded-lg"
            aria-label="Send message"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowUp className="h-4 w-4" />
            )}
          </Button>
        </div>
        <p className="mt-2 text-center text-xs text-[#a3a3a3]">
          Press Enter to send, Shift + Enter for new line
        </p>
      </div>
    </div>
  );
}
