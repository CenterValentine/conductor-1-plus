import type { TreeNode } from './types';

export const initialTree: TreeNode[] = [
  {
    id: 'root',
    title: 'Root',
    contentType: 'folder',
    role: 'primary',
    displayOrder: 0,
    children: [
      {
        id: 'inbox',
        title: 'Inbox',
        contentType: 'folder',
        role: 'primary',
        parentId: 'root',
        displayOrder: 0,
        children: [
          {
            id: 'welcome-note',
            title: 'Welcome.md',
            contentType: 'note',
            role: 'primary',
            parentId: 'inbox',
            displayOrder: 0,
          },
        ],
      },
      {
        id: 'projects',
        title: 'Projects',
        contentType: 'folder',
        role: 'primary',
        parentId: 'root',
        displayOrder: 1,
        children: [
          {
            id: 'ai-studio-chat',
            title: 'Studio Chat',
            contentType: 'chat',
            role: 'primary',
            parentId: 'projects',
            displayOrder: 0,
          },
          {
            id: 'agent-blueprint',
            title: 'Agent Blueprint',
            contentType: 'agent',
            role: 'primary',
            parentId: 'projects',
            displayOrder: 1,
          },
        ],
      },
      {
        id: 'references',
        title: 'References',
        contentType: 'folder',
        role: 'primary',
        parentId: 'root',
        displayOrder: 2,
        children: [
          {
            id: 'ai-spec',
            title: 'AI Spec.pdf',
            contentType: 'reference',
            role: 'primary',
            parentId: 'references',
            displayOrder: 0,
          },
        ],
      },
    ],
  },
];

export function flattenTree(nodes: TreeNode[]): TreeNode[] {
  const result: TreeNode[] = [];
  const walk = (items: TreeNode[]) => {
    for (const item of items) {
      result.push(item);
      if (item.children) walk(item.children);
    }
  };
  walk(nodes);
  return result;
}

export function findNode(nodes: TreeNode[], id: string): TreeNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findNode(node.children, id);
      if (found) return found;
    }
  }
  return undefined;
}

export function removeNode(nodes: TreeNode[], id: string): TreeNode[] {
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

export function updateTreeOrder(nodes: TreeNode[]): TreeNode[] {
  return nodes.map((node, index) => {
    const next = { ...node, displayOrder: index };
    if (node.children) {
      next.children = updateTreeOrder(node.children);
    }
    return next;
  });
}
