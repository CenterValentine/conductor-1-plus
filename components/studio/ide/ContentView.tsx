'use client';

import type { ContentType } from '@/lib/content/types';

import ChatPanel from '@/components/studio/ChatPanel';
import { NodeContextMenu } from './NodeMenu';
import MarkdownEditor from './MarkdownEditor';

export default function ContentView({
  title,
  contentType,
  contentId,
  onCreateNode,
  onDeleteNode,
  onShareNode,
}: {
  title?: string;
  contentType?: ContentType;
  contentId?: string;
  onCreateNode: (type: ContentType) => void;
  onDeleteNode: () => void;
  onShareNode: () => void;
}) {
  if (!contentType) {
    return (
      <NodeContextMenu
        onCreate={onCreateNode}
        onDuplicate={() => undefined}
        onDelete={onDeleteNode}
        onShare={onShareNode}
      >
        <div className="panel">
          <div className="text-lg font-semibold">No content selected</div>
          <p className="text-sm text-[color:var(--ink-muted)]">
            Select a file from the tree to begin.
          </p>
        </div>
      </NodeContextMenu>
    );
  }

  if (contentType === 'chat') {
    return (
      <NodeContextMenu
        onCreate={onCreateNode}
        onDuplicate={() => undefined}
        onDelete={onDeleteNode}
        onShare={onShareNode}
      >
        <div className="flex flex-col gap-4">
          <MarkdownEditor
            placeholder="Add a note for this chat..."
            contentId={contentId ? `${contentId}-note` : undefined}
          />
          <ChatPanel />
        </div>
      </NodeContextMenu>
    );
  }

  return (
    <NodeContextMenu
      onCreate={onCreateNode}
      onDuplicate={() => undefined}
      onDelete={onDeleteNode}
      onShare={onShareNode}
    >
      <div className="panel">
        <div className="text-xl font-semibold">{title}</div>
        <div className="mt-2 text-sm text-[color:var(--ink-muted)]">
          Content type: {contentType}
        </div>
        <div className="mt-6 text-xs uppercase tracking-[0.2em] text-[color:var(--ink-muted)]">
          Tiptap Document
        </div>
        <div className="mt-3">
          <MarkdownEditor
            placeholder="Start typing in markdown..."
            contentId={contentId}
          />
        </div>
      </div>
    </NodeContextMenu>
  );
}
