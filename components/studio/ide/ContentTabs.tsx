'use client';

import { X, Pin } from 'lucide-react';
import type { ContentType } from '@/lib/content/types';

export type TabItem = {
  id: string;
  title: string;
  contentType: ContentType;
  pinned?: boolean;
};

export default function ContentTabs({
  tabs,
  activeId,
  onSelect,
  onClose,
  onTogglePin,
}: {
  tabs: TabItem[];
  activeId?: string | null;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onTogglePin: (id: string) => void;
}) {
  return (
    <div className="tab-scroll flex items-center gap-2">
      {tabs.map(tab => (
        <button
          key={tab.id}
          type="button"
          className={`tab ${tab.id === activeId ? 'tab-active' : ''}`}
          onClick={() => onSelect(tab.id)}
        >
          <span className="tab-title">{tab.title}</span>
          <span className="tab-actions">
            <button
              type="button"
              className="tab-icon"
              aria-label="Pin"
              onClick={event => {
                event.stopPropagation();
                onTogglePin(tab.id);
              }}
            >
              <Pin size={12} />
            </button>
            {!tab.pinned && (
              <button
                type="button"
                className="tab-icon"
                aria-label="Close"
                onClick={event => {
                  event.stopPropagation();
                  onClose(tab.id);
                }}
              >
                <X size={12} />
              </button>
            )}
          </span>
        </button>
      ))}
    </div>
  );
}
