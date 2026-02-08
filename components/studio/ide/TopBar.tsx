'use client';

import { Search, Sparkles } from 'lucide-react';
import type { TreeNode } from '@/lib/content/types';

function findPath(nodes: TreeNode[], id: string, path: TreeNode[] = []): TreeNode[] | null {
  for (const node of nodes) {
    const next = [...path, node];
    if (node.id === id) return next;
    if (node.children) {
      const found = findPath(node.children, id, next);
      if (found) return found;
    }
  }
  return null;
}

export default function TopBar({
  tree,
  activeId,
}: {
  tree: TreeNode[];
  activeId?: string | null;
}) {
  const path = activeId ? findPath(tree, activeId) : null;

  return (
    <div className="panel panel-header">
      <div className="flex flex-col">
        <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--ink-muted)]">
          Breadcrumbs
        </div>
        <div className="text-sm">
          {path
            ? path.map(node => node.title).join(' / ')
            : 'Select content to view'}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button className="icon-button" type="button" aria-label="Quick actions">
          <Sparkles size={16} />
        </button>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--ink-muted)]" />
          <input
            className="input pl-9"
            placeholder="Search content, tags, or commands"
          />
        </div>
      </div>
    </div>
  );
}
