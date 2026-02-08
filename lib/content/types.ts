export type ContentType =
  | 'folder'
  | 'note'
  | 'reference'
  | 'chat'
  | 'tool'
  | 'agent'
  | 'speech'
  | 'html'
  | 'template'
  | 'code'
  | 'visualization';

export type ContentRole = 'primary' | 'nested' | 'system';

export type ContentNode = {
  id: string;
  title: string;
  contentType: ContentType;
  role: ContentRole;
  parentId?: string | null;
  displayOrder: number;
  children?: ContentNode[];
};

export type TreeNode = ContentNode & { children?: TreeNode[] };
