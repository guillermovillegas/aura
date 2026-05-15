import { ReactNode } from 'react';

export function Stage({ children }: { children: ReactNode }) {
  return <div className="flex-1 flex flex-col bg-bg-1 overflow-hidden relative">{children}</div>;
}
