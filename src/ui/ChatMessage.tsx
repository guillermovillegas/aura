import { cn } from '@/lib/utils';
import { actionStack } from '@/agent/action-stack';

export type ChatMsg = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actions?: { label: string; key: string }[];
};

export function ChatMessage({ msg }: { msg: ChatMsg }) {
  const isUser = msg.role === 'user';
  return (
    <div
      className={cn(
        'rounded-xl px-3 py-2 text-xs leading-snug max-w-[90%]',
        isUser
          ? 'bg-[#1a2435] text-[#cfdcee] self-end'
          : 'bg-bg-3 border border-line text-text-1 self-start',
      )}
    >
      <div>{msg.text}</div>
      {msg.actions && msg.actions.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {msg.actions.map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={() => actionStack.undoTo(a.key)}
              title="click to undo this action"
              className="text-[9px] px-1.5 py-0.5 rounded bg-[#1f2a3a] text-[#8cd] hover:bg-[#243345] cursor-pointer"
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
