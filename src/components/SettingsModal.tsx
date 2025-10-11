"use client";
import React from "react";

export default function SettingsModal({
  open,
  apiBase,
  onSave,
  onClose,
}: {
  open: boolean;
  apiBase: string;
  onSave: (v: string) => void;
  onClose: () => void;
}) {
  const [value, setValue] = React.useState(apiBase);
  React.useEffect(() => setValue(apiBase), [apiBase]);

  if (!open) return null;
  return (
    <div role="dialog" aria-modal className="fixed inset-0 z-20 grid place-items-center bg-black/70">
      <div className="w-full max-w-md rounded-xl border border-green-500/20 glass neon p-4">
        <div className="text-primary font-mono mb-2">Settings</div>
        <label className="text-sm">API Base URL</label>
        <input
          className="w-full mt-1 bg-black/40 border border-green-500/20 rounded-md px-3 py-2 outline-none focus:border-primary font-mono"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="http://192.168.x.x:5000"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button className="px-3 py-2 rounded-md border border-green-500/30" onClick={onClose}>Cancel</button>
          <button
            className="px-3 py-2 rounded-md bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
            onClick={() => {
              onSave(value);
              onClose();
            }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
