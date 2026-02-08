'use client';

import { useMemo, useState } from 'react';
import { Tree } from 'react-arborist';
import type { NodeApi, MoveHandler } from 'react-arborist';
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
} from 'lucide-react';
import type { ContentType, TreeNode } from '@/lib/content/types';
import { NodeContextMenu, NodeMenuButton } from './NodeMenu';

const iconMap: Record<ContentType, JSX.Element> = {
  folder: <Folder size={16} />,
  note: <FileText size={16} />,
  reference: <Image size={16} />,
  chat: <MessageCircle size={16} />,
  tool: <Wrench size={16} />,
  agent: <Bot size={16} />,
  speech: <Mic size={16} />,
  html: <FileCode size={16} />,
  template: <LayoutTemplate size={16} />,
  code: <FileJson size={16} />,
  visualization: <BarChart3 size={16} />,
};

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function removeNode(nodes: TreeNode[], id: string): TreeNode[] {
  return nodes
    .map(node => {
      if (node.id === id) return null;
      if (node.children) {
        return { ...node, children: removeNode(node.children, id) };
      }
      return node;
    })
    .filter(Boolean) as TreeNode[];
}

function insertNode(
  nodes: TreeNode[],
  node: TreeNode,
  parentId: string | null,
  index: number,
): TreeNode[] {
  if (!parentId) {
    const next = [...nodes];
    next.splice(index, 0, node);
    return next;
  }
  return nodes.map(item => {
    if (item.id === parentId) {
      const children = item.children ? [...item.children] : [];
      children.splice(index, 0, node);
      return { ...item, children };
    }
    if (item.children) {
      return { ...item, children: insertNode(item.children, node, parentId, index) };
    }
    return item;
  });
}

function reindex(nodes: TreeNode[]): TreeNode[] {
  return nodes.map((node, index) => {
    const next = { ...node, displayOrder: index };
    if (node.children) next.children = reindex(node.children);
    return next;
  });
}

export default function TreePanel({
  treeData,
  setTreeData,
  selectedIds,
  setSelectedIds,
  activeId,
  onOpenNode,
  onCreateNode,
  onBulkDelete,
}: {
  treeData: TreeNode[];
  setTreeData: (next: TreeNode[]) => void;
  selectedIds: string[];
  setSelectedIds: (ids: string[]) => void;
  activeId?: string | null;
  onOpenNode: (id: string) => void;
  onCreateNode: (type: ContentType, parentId?: string | null) => void;
  onBulkDelete: (ids: string[]) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const treeState = useMemo(() => deepClone(treeData), [treeData]);

  const handleMove: MoveHandler<TreeNode> = ({ dragIds, parentId, index }) => {
    let next = treeState;
    for (const id of dragIds) {
      const node = findNode(next, id);
      if (!node) continue;
      next = removeNode(next, id);
      next = insertNode(next, node, parentId as string | null, index);
    }
    setTreeData(reindex(next));
  };

  const handleCreate = (type: ContentType) => {
    const target = selectedIds.length === 1 ? selectedIds[0] : null;
    onCreateNode(type, target ?? null);
  };

  return (
    <div className="panel panel-shell">
      <div className="panel-header">
        <div>
          <div className="panel-title">Workspace</div>
          <div className="text-xs text-[color:var(--ink-muted)]">{selectedIds.length || 0} selected</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="icon-button"
            aria-label="Toggle tree"
            onClick={() => setCollapsed(prev => !prev)}
          >
            {collapsed ? '›' : '‹'}
          </button>
          {selectedIds.length > 0 && (
            <button
              type="button"
              className="icon-button"
              onClick={() => onBulkDelete(selectedIds)}
              aria-label="Delete selected"
            >
              <Trash2 size={16} />
            </button>
          )}
          <NodeMenuButton
            onCreate={handleCreate}
            onDuplicate={() => undefined}
            onDelete={() => undefined}
            onShare={() => undefined}
          />
        </div>
      </div>

      {!collapsed && (
        <NodeContextMenu
          onCreate={handleCreate}
          onDuplicate={() => undefined}
          onDelete={() => undefined}
          onShare={() => undefined}
        >
          <div className="mt-3 flex-1 overflow-auto">
            <Tree
              data={treeState}
              width="100%"
              height={600}
              rowHeight={34}
              indent={18}
              openByDefault
              onSelect={nodes => setSelectedIds(nodes.map(item => item.id))}
              onMove={handleMove}
            >
              {({ node, style, dragHandle }) => (
                <NodeRow
                  node={node}
                  style={style}
                  dragHandle={dragHandle}
                  activeId={activeId}
                  onOpenNode={onOpenNode}
                  onCreateNode={onCreateNode}
                  onBulkDelete={onBulkDelete}
                  selectedIds={selectedIds}
                />
              )}
            </Tree>
          </div>
        </NodeContextMenu>
      )}
    </div>
  );
}

function NodeRow({
  node,
  style,
  dragHandle,
  activeId,
  onOpenNode,
  onCreateNode,
  onBulkDelete,
  selectedIds,
}: {
  node: NodeApi<TreeNode>;
  style: React.CSSProperties;
  dragHandle: React.Ref<HTMLDivElement>;
  activeId?: string | null;
  onOpenNode: (id: string) => void;
  onCreateNode: (type: ContentType, parentId?: string | null) => void;
  onBulkDelete: (ids: string[]) => void;
  selectedIds: string[];
}) {
  const data = node.data;
  const isActive = activeId === data.id;

  const handleClick = (event: React.MouseEvent) => {
    const isMulti = event.metaKey || event.ctrlKey || event.shiftKey;
    if (!isMulti) {
      onOpenNode(data.id);
    }
  };

  return (
    <NodeContextMenu
      onCreate={type => onCreateNode(type, data.contentType === 'folder' ? data.id : data.parentId ?? null)}
      onDuplicate={() => undefined}
      onDelete={() => onBulkDelete([data.id])}
      onShare={() => undefined}
    >
      <div
        ref={dragHandle}
        style={style}
        className={`tree-row ${node.isSelected ? 'tree-row-selected' : ''} ${isActive ? 'tree-row-active' : ''} ${node.state?.isDropTarget ? 'tree-row-drop' : ''}`}
        onClick={handleClick}
      >
        <div className="tree-icon">{iconMap[data.contentType]}</div>
        <div className="tree-title">{data.title}</div>
      </div>
    </NodeContextMenu>
  );
}

function findNode(nodes: TreeNode[], id: string): TreeNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findNode(node.children, id);
      if (found) return found;
    }
  }
  return undefined;
}
