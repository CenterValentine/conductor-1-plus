'use client';

import { useMemo, useState } from 'react';
import { initialTree } from '@/lib/content/tree';
import type { ContentType, TreeNode } from '@/lib/content/types';
import TreePanel from './TreePanel';
import AppHeader from './AppHeader';
import TopBar from './TopBar';
import ContentTabs, { type TabItem } from './ContentTabs';
import ContentView from './ContentView';
import Toolbelt from './Toolbelt';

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

function insertNode(nodes: TreeNode[], parentId: string | null, node: TreeNode): TreeNode[] {
  if (!parentId) {
    return [...nodes, node];
  }
  return nodes.map(item => {
    if (item.id === parentId) {
      const children = item.children ? [...item.children, node] : [node];
      return { ...item, children };
    }
    if (item.children) {
      return { ...item, children: insertNode(item.children, parentId, node) };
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

function removeNodes(nodes: TreeNode[], ids: string[]): TreeNode[] {
  return nodes
    .map(node => {
      if (ids.includes(node.id)) return null;
      if (node.children) {
        return { ...node, children: removeNodes(node.children, ids) };
      }
      return node;
    })
    .filter(Boolean) as TreeNode[];
}

export default function IdeShell() {
  const [tree, setTree] = useState<TreeNode[]>(initialTree);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [tabs, setTabs] = useState<TabItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<TreeNode[] | null>(null);

  const activeNode = useMemo(
    () => (activeId ? findNode(tree, activeId) : undefined),
    [activeId, tree],
  );

  const openNode = (id: string) => {
    const node = findNode(tree, id);
    if (!node) return;
    setTabs(prev => {
      if (prev.some(tab => tab.id === id)) return prev;
      return [...prev, { id, title: node.title, contentType: node.contentType }];
    });
    setActiveId(id);
    setSelectedIds([id]);
  };

  const closeTab = (id: string) => {
    setTabs(prev => {
      const remaining = prev.filter(tab => tab.id !== id);
      if (activeId === id) {
        setActiveId(remaining.at(-1)?.id ?? null);
      }
      return remaining;
    });
  };

  const togglePin = (id: string) => {
    setTabs(prev =>
      prev.map(tab =>
        tab.id === id ? { ...tab, pinned: !tab.pinned } : tab,
      ),
    );
  };

  const createNode = (type: ContentType, parentId?: string | null) => {
    const newNode: TreeNode = {
      id: `${type}-${Date.now()}`,
      title: `Untitled ${type}`,
      contentType: type,
      role: 'primary',
      parentId: parentId ?? null,
      displayOrder: 0,
    };
    const next = reindex(insertNode(tree, parentId ?? null, newNode));
    setTree(next);
    openNode(newNode.id);
  };

  const bulkDelete = (ids: string[]) => {
    if (ids.length === 0) return;
    setUndoSnapshot(tree);
    const next = reindex(removeNodes(tree, ids));
    setTree(next);
    setTabs(prev => prev.filter(tab => !ids.includes(tab.id)));
    if (ids.includes(activeId ?? '')) {
      setActiveId(null);
    }
    setSelectedIds([]);
  };

  const undoDelete = () => {
    if (!undoSnapshot) return;
    setTree(undoSnapshot);
    setUndoSnapshot(null);
  };

  return (
    <div className="main-shell">
      <AppHeader />
      <div className="app-body">
        <TreePanel
          treeData={tree}
          setTreeData={setTree}
          selectedIds={selectedIds}
          setSelectedIds={setSelectedIds}
          activeId={activeId}
          onOpenNode={openNode}
          onCreateNode={createNode}
          onBulkDelete={bulkDelete}
        />
        {undoSnapshot && (
          <button
            className="button button-secondary mt-3"
            type="button"
            onClick={undoDelete}
          >
            Undo delete
          </button>
        )}
        <div className="panel-shell gap-3">
          <TopBar tree={tree} activeId={activeId} />
          <div className="panel">
            <ContentTabs
              tabs={tabs}
              activeId={activeId}
              onSelect={setActiveId}
              onClose={closeTab}
              onTogglePin={togglePin}
            />
          </div>
          <ContentView
            title={activeNode?.title}
            contentType={activeNode?.contentType}
            contentId={activeNode?.id}
            onCreateNode={type => createNode(type, activeNode?.parentId ?? null)}
            onDeleteNode={() => {
              if (activeNode) bulkDelete([activeNode.id]);
            }}
            onShareNode={() => undefined}
          />
        </div>

        <Toolbelt contentType={activeNode?.contentType} />
      </div>
    </div>
  );
}
