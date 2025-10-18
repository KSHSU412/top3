'use client';

import { useRef } from 'react';
import { toast } from 'sonner';
import { exportTop3, importTop3 } from '@/lib/backup';
import { Button } from './ui/button';

export function BackupControls() {
  const filePickerRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    try {
      const blob = await exportTop3();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `top3-backup-${new Date().toISOString()}.json`;
      anchor.rel = 'noopener';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success('Backup exported');
    } catch (error) {
      console.error(error);
      toast.error('Could not export backup');
    }
  };

  const handleImport = () => {
    filePickerRef.current?.click();
  };

  const onFileChange: React.ChangeEventHandler<HTMLInputElement> = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    try {
      await importTop3(file);
      toast.success('Backup imported');
      window.setTimeout(() => window.location.reload(), 350);
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Import failed');
    }
  };

  return (
    <div
      className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-medium text-white/70 shadow-glass backdrop-blur-xl"
      role="group"
      aria-label="Backup controls"
    >
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={handleExport}
        aria-label="Export backup as JSON"
        className="px-3 py-1 text-xs"
      >
        Export
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={handleImport}
        aria-label="Import backup from JSON"
        className="px-3 py-1 text-xs"
      >
        Import
      </Button>
      <input
        ref={filePickerRef}
        type="file"
        accept="application/json"
        hidden
        onChange={onFileChange}
      />
    </div>
  );
}
