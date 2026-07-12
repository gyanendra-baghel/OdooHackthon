'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { MoreHorizontal } from 'lucide-react';

export interface Action {
  label: string;
  onClick: () => void;
  variant?: 'default' | 'destructive';
}

export default function ActionMenu({ actions }: { actions: Action[] }) {
  if (actions.length === 0) return null;
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button className="action-menu__trigger" aria-label="Actions">
          <MoreHorizontal size={16} />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="action-menu__content" align="end" sideOffset={4}>
          {actions.map((a) => (
            <DropdownMenu.Item
              key={a.label}
              className={`action-menu__item ${a.variant === 'destructive' ? 'action-menu__item--destructive' : ''}`}
              onSelect={(e) => {
                e.preventDefault();
                a.onClick();
              }}
            >
              {a.label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
