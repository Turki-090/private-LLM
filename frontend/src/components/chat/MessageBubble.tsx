import type { Message } from '@/lib/types';

type MessageBubbleProps = {
  message: Message;
};

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  if (isUser) {
    return (
      <div className="w-full py-3">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-2xl bg-[#2f2f2f] px-4 py-3 text-[15px] leading-7 text-[#ececec]">
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full border-b border-[#3a3a3a]/30 py-6">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <div className="flex gap-4">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-[#10a37f] text-[10px] font-semibold text-white">
            {isSystem ? 'S' : 'AI'}
          </div>
          <div className="min-w-0 flex-1 text-[15px] leading-7 text-[#ececec]">
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
