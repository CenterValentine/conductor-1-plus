'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/studio/chat', label: 'Chat' },
  { href: '/studio/tools', label: 'Tools' },
  { href: '/studio/rag', label: 'RAG' },
  { href: '/studio/speech', label: 'Speech' },
  { href: '/studio/settings', label: 'Settings' },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className="panel" aria-label="Studio navigation">
      <div className="panel-title">AI SDK Studio</div>
      <p className="text-sm text-[color:var(--ink-muted)]">
        Full-stack sandbox for providers, tools, and pipelines.
      </p>
      <div className="mt-6 flex flex-col gap-2">
        {navItems.map(item => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
      <div className="mt-8 rounded-2xl border border-[color:var(--panel-border)] bg-[color:var(--bg-soft)] p-4 text-xs text-[color:var(--ink-muted)]">
        <div className="font-semibold text-[color:var(--ink)]">Epoch 1</div>
        <div className="mt-2">Local-only settings and BYOK vault.</div>
        <div className="mt-2">Streaming + structured output fallback enabled.</div>
      </div>
    </nav>
  );
}
