'use client';

import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

export interface Action {
  label: string;
  onClick: () => void;
  variant?: 'default' | 'destructive';
}

export default function ActionMenu({ actions }: { actions: Action[] }) {
  if (actions.length === 0) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Actions">
          <MoreHorizontal size={16} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={4}>
        {actions.map((a) => (
          <DropdownMenuItem
            key={a.label}
            variant={a.variant === 'destructive' ? 'destructive' : 'default'}
            onSelect={(e) => {
              e.preventDefault();
              a.onClick();
            }}
          >
            {a.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
