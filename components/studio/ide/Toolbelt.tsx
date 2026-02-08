'use client';

import type { ContentType } from '@/lib/content/types';
import { MessageCircle, Link2, Tags, Wand2, Share2 } from 'lucide-react';

const toolbeltMap: Record<ContentType, Array<{ label: string; icon: JSX.Element }>> = {
  folder: [
    { label: 'New item', icon: <Wand2 size={14} /> },
    { label: 'Share folder', icon: <Share2 size={14} /> },
  ],
  note: [
    { label: 'Add tag', icon: <Tags size={14} /> },
    { label: 'Copy link', icon: <Link2 size={14} /> },
  ],
  reference: [
    { label: 'Open source', icon: <Link2 size={14} /> },
    { label: 'Share', icon: <Share2 size={14} /> },
  ],
  chat: [
    { label: 'Resume chat', icon: <MessageCircle size={14} /> },
    { label: 'Share chat', icon: <Share2 size={14} /> },
  ],
  tool: [
    { label: 'Run tool', icon: <Wand2 size={14} /> },
    { label: 'Share', icon: <Share2 size={14} /> },
  ],
  agent: [
    { label: 'Run agent', icon: <Wand2 size={14} /> },
    { label: 'Share', icon: <Share2 size={14} /> },
  ],
  speech: [
    { label: 'Transcribe', icon: <Wand2 size={14} /> },
    { label: 'Share', icon: <Share2 size={14} /> },
  ],
  html: [
    { label: 'Preview', icon: <Wand2 size={14} /> },
    { label: 'Share', icon: <Share2 size={14} /> },
  ],
  template: [
    { label: 'Instantiate', icon: <Wand2 size={14} /> },
    { label: 'Share', icon: <Share2 size={14} /> },
  ],
  code: [
    { label: 'Copy snippet', icon: <Link2 size={14} /> },
    { label: 'Share', icon: <Share2 size={14} /> },
  ],
  visualization: [
    { label: 'Refresh data', icon: <Wand2 size={14} /> },
    { label: 'Share', icon: <Share2 size={14} /> },
  ],
};

export default function Toolbelt({ contentType }: { contentType?: ContentType }) {
  return (
    <div className="panel panel-shell">
      <div className="panel-header">
        <div>
          <div className="panel-title">Toolbelt</div>
          <div className="text-xs text-[color:var(--ink-muted)]">
            Contextual controls
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {contentType
          ? toolbeltMap[contentType].map(item => (
              <button key={item.label} className="button button-secondary" type="button">
                <span className="inline-flex items-center gap-2">
                  {item.icon}
                  {item.label}
                </span>
              </button>
            ))
          : (
            <div className="text-sm text-[color:var(--ink-muted)]">
              Select a content node to see tools.
            </div>
          )}
      </div>
    </div>
  );
}
