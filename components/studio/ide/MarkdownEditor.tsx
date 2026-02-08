'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Markdown from '@tiptap/markdown';
import { useEffect, useMemo, useRef, useState } from 'react';

export default function MarkdownEditor({
  placeholder,
  contentId,
}: {
  placeholder?: string;
  contentId?: string;
}) {
  const [initialMarkdown, setInitialMarkdown] = useState<string>('');
  const saveTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!contentId) return;
    let isMounted = true;
    fetch('/api/content/get', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentId }),
    })
      .then(res => res.json())
      .then(data => {
        if (!isMounted) return;
        if (data?.markdown) setInitialMarkdown(data.markdown);
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, [contentId]);

  const content = useMemo(() => {
    if (initialMarkdown) return initialMarkdown;
    if (placeholder) return placeholder;
    return '';
  }, [initialMarkdown, placeholder]);

  const editor = useEditor({
    extensions: [StarterKit, Markdown],
    content,
    contentType: 'markdown',
    enableInputRules: false,
  });

  useEffect(() => {
    if (!editor || !contentId) return;

    const handler = () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
      saveTimeout.current = setTimeout(async () => {
        const markdown = editor.storage.markdown?.getMarkdown?.() ?? '';
        const tiptapJson = editor.getJSON();
        await fetch('/api/content/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contentId, markdown, tiptapJson }),
        });
      }, 800);
    };

    editor.on('update', handler);
    return () => {
      editor.off('update', handler);
    };
  }, [editor, contentId]);

  return (
    <div className="editor-shell">
      <EditorContent editor={editor} />
    </div>
  );
}
