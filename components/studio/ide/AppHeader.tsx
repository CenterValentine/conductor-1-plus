'use client';

import { User, Settings } from 'lucide-react';

export default function AppHeader() {
  return (
    <header className="panel panel-header">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-[rgba(255,255,255,0.08)]">
          <img
            src="/brand/logo.png"
            alt="Conductor 1+"
            className="h-full w-full object-contain"
          />
        </div>
        <div>
          <div className="text-sm font-semibold">Conductor 1+</div>
          <div className="text-xs text-[color:var(--ink-muted)]">
            AI Orchestration Platform
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button className="icon-button" type="button" aria-label="Profile">
          <User size={16} />
        </button>
        <button className="icon-button" type="button" aria-label="System settings">
          <Settings size={16} />
        </button>
      </div>
    </header>
  );
}
