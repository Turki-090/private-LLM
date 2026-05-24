'use client';

import {
  LogOut,
  Menu,
  MessageSquarePlus,
  Trash2,
  X,
} from 'lucide-react';
import type { Conversation } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

type SidebarProps = {
  conversations: Conversation[];
  selectedId: string | null;
  userName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onDelete: (id: string) => void;
  onLogout: () => void;
  creating?: boolean;
};

export function Sidebar({
  conversations,
  selectedId,
  userName,
  open,
  onOpenChange,
  onSelect,
  onNewChat,
  onDelete,
  onLogout,
  creating,
}: SidebarProps) {
  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => onOpenChange(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#3a3a3a] bg-[#171717] transition-transform duration-200 md:static md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        )}
      >
        <div className="flex items-center justify-between p-3 md:hidden">
          <span className="text-sm font-medium text-[#ececec]">Menu</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-3">
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={onNewChat}
            disabled={creating}
          >
            <MessageSquarePlus className="h-4 w-4" />
            {creating ? 'Creating...' : 'New Chat'}
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-2">
          {conversations.length === 0 ? (
            <p className="px-3 py-2 text-xs text-[#a3a3a3]">No conversations yet</p>
          ) : (
            <ul className="space-y-0.5">
              {conversations.map((conversation) => {
                const isActive = conversation.id === selectedId;

                return (
                  <li key={conversation.id}>
                    <div
                      className={cn(
                        'group flex items-center gap-1 rounded-lg pr-1 transition-colors',
                        isActive
                          ? 'bg-[#2f2f2f]'
                          : 'hover:bg-[#2f2f2f]/60',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(conversation.id);
                          onOpenChange(false);
                        }}
                        className="min-w-0 flex-1 truncate px-3 py-2.5 text-left text-sm text-[#ececec]"
                        title={conversation.title}
                      >
                        {conversation.title}
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(conversation.id);
                        }}
                        aria-label={`Delete ${conversation.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[#a3a3a3] hover:text-red-400" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-[#3a3a3a] p-3">
          {userName && (
            <p className="mb-2 truncate px-1 text-xs text-[#a3a3a3]">{userName}</p>
          )}
          <Button
            variant="ghost"
            className="w-full justify-start gap-2"
            onClick={onLogout}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>
    </>
  );
}

export function SidebarToggle({
  onClick,
}: {
  onClick: () => void;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="md:hidden"
      onClick={onClick}
      aria-label="Open menu"
    >
      <Menu className="h-5 w-5" />
    </Button>
  );
}
