'use client';

import * as ContextMenu from '@radix-ui/react-context-menu';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Folder,
  FileText,
  MessageCircle,
  Wrench,
  Bot,
  Mic,
  FileCode,
  FileJson,
  Image,
  LayoutTemplate,
  BarChart3,
  Trash2,
  Copy,
  Share2,
  Plus,
} from 'lucide-react';
import type { ContentType } from '@/lib/content/types';

const typeOptions: Array<{ type: ContentType; label: string; icon: JSX.Element }> = [
  { type: 'folder', label: 'Folder', icon: <Folder size={14} /> },
  { type: 'note', label: 'Note', icon: <FileText size={14} /> },
  { type: 'reference', label: 'Reference', icon: <Image size={14} /> },
  { type: 'chat', label: 'Chat', icon: <MessageCircle size={14} /> },
  { type: 'tool', label: 'Tool', icon: <Wrench size={14} /> },
  { type: 'agent', label: 'Agent', icon: <Bot size={14} /> },
  { type: 'speech', label: 'Speech', icon: <Mic size={14} /> },
  { type: 'html', label: 'HTML', icon: <FileCode size={14} /> },
  { type: 'template', label: 'Template', icon: <LayoutTemplate size={14} /> },
  { type: 'code', label: 'Code', icon: <FileJson size={14} /> },
  { type: 'visualization', label: 'Visualization', icon: <BarChart3 size={14} /> },
];

function MenuItems({
  onCreate,
  onDuplicate,
  onDelete,
  onShare,
}: {
  onCreate: (type: ContentType) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onShare: () => void;
}) {
  return (
    <>
      <ContextMenu.Sub>
        <ContextMenu.SubTrigger className="menu-item">
          <span className="menu-item-icon">
            <Plus size={14} />
          </span>
          New
        </ContextMenu.SubTrigger>
        <ContextMenu.Portal>
          <ContextMenu.SubContent className="menu">
          {typeOptions.map(option => (
            <ContextMenu.Item
              key={option.type}
              className="menu-item"
              onSelect={() => onCreate(option.type)}
            >
              <span className="menu-item-icon">{option.icon}</span>
              {option.label}
            </ContextMenu.Item>
          ))}
          </ContextMenu.SubContent>
        </ContextMenu.Portal>
      </ContextMenu.Sub>
      <ContextMenu.Item className="menu-item" onSelect={onDuplicate}>
        <span className="menu-item-icon">
          <Copy size={14} />
        </span>
        Duplicate
      </ContextMenu.Item>
      <ContextMenu.Item className="menu-item" onSelect={onShare}>
        <span className="menu-item-icon">
          <Share2 size={14} />
        </span>
        Share
      </ContextMenu.Item>
      <ContextMenu.Separator className="menu-separator" />
      <ContextMenu.Item className="menu-item menu-item-danger" onSelect={onDelete}>
        <span className="menu-item-icon">
          <Trash2 size={14} />
        </span>
        Delete
      </ContextMenu.Item>
    </>
  );
}

function DropdownMenuItems({
  onCreate,
  onDuplicate,
  onDelete,
  onShare,
}: {
  onCreate: (type: ContentType) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onShare: () => void;
}) {
  return (
    <>
      <DropdownMenu.Sub>
        <DropdownMenu.SubTrigger className="menu-item">
          <span className="menu-item-icon">
            <Plus size={14} />
          </span>
          New
        </DropdownMenu.SubTrigger>
        <DropdownMenu.Portal>
          <DropdownMenu.SubContent className="menu">
          {typeOptions.map(option => (
            <DropdownMenu.Item
              key={option.type}
              className="menu-item"
              onSelect={() => onCreate(option.type)}
            >
              <span className="menu-item-icon">{option.icon}</span>
              {option.label}
            </DropdownMenu.Item>
          ))}
          </DropdownMenu.SubContent>
        </DropdownMenu.Portal>
      </DropdownMenu.Sub>
      <DropdownMenu.Item className="menu-item" onSelect={onDuplicate}>
        <span className="menu-item-icon">
          <Copy size={14} />
        </span>
        Duplicate
      </DropdownMenu.Item>
      <DropdownMenu.Item className="menu-item" onSelect={onShare}>
        <span className="menu-item-icon">
          <Share2 size={14} />
        </span>
        Share
      </DropdownMenu.Item>
      <DropdownMenu.Separator className="menu-separator" />
      <DropdownMenu.Item className="menu-item menu-item-danger" onSelect={onDelete}>
        <span className="menu-item-icon">
          <Trash2 size={14} />
        </span>
        Delete
      </DropdownMenu.Item>
    </>
  );
}

export function NodeContextMenu({
  children,
  onCreate,
  onDuplicate,
  onDelete,
  onShare,
}: {
  children: React.ReactNode;
  onCreate: (type: ContentType) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onShare: () => void;
}) {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>{children}</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content className="menu" sideOffset={6} align="start">
          <MenuItems
            onCreate={onCreate}
            onDuplicate={onDuplicate}
            onDelete={onDelete}
            onShare={onShare}
          />
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}

export function NodeMenuButton({
  onCreate,
  onDuplicate,
  onDelete,
  onShare,
}: {
  onCreate: (type: ContentType) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onShare: () => void;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button className="icon-button" type="button" aria-label="New">
          <Plus size={16} />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="menu" sideOffset={6} align="start">
          <DropdownMenuItems
            onCreate={onCreate}
            onDuplicate={onDuplicate}
            onDelete={onDelete}
            onShare={onShare}
          />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
