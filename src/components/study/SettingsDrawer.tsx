"use client";

import { useState, type ChangeEvent } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import type { AISettings } from "@/types/study-guide";

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  aiSettings: AISettings;
  onSaveAISettings: (settings: AISettings) => void;
  onExportBackup: () => string;
  onImportBackup: (rawJson: string) => void;
  onClearAll: () => void;
}

function SettingsDrawerContent({
  aiSettings,
  onSaveAISettings,
  onExportBackup,
  onImportBackup,
  onClearAll,
}: Omit<SettingsDrawerProps, "open" | "onClose">) {
  const [provider, setProvider] = useState<AISettings["provider"]>(
    aiSettings.provider
  );
  const [apiKey, setApiKey] = useState(aiSettings.apiKey);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  function handleSaveAI() {
    onSaveAISettings({
      provider,
      apiKey: apiKey.trim(),
    });
    setStatusMessage("Evaluator settings saved locally.");
  }

  function handleDownloadBackup() {
    const json = onExportBackup();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `myintervieways-progress-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage("Progress JSON downloaded.");
  }

  function handleFileImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onImportBackup(String(reader.result ?? ""));
        setStatusMessage("Progress imported successfully.");
      } catch {
        setStatusMessage("Invalid JSON backup file.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Answer Evaluation Engine
        </h3>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          The built-in Offline Smart Rubric works immediately with zero API
          key. Optionally connect a Gemini or OpenAI key for deeper AI coaching
          (falls back to Offline Rubric if unreachable).
        </p>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(
            [
              ["offline", "Offline Rubric"],
              ["gemini", "Gemini AI"],
              ["openai", "OpenAI"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setProvider(id)}
              className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                provider === id
                  ? "border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-200"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {provider !== "offline" ? (
          <div className="space-y-1.5">
            <label
              htmlFor="ai-api-key"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {provider === "gemini" ? "Gemini API Key" : "OpenAI API Key"}{" "}
              (optional if configured in server .env)
            </label>
            <input
              id="ai-api-key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={provider === "gemini" ? "AIza..." : "sk-..."}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        ) : null}

        <Button variant="primary" onClick={handleSaveAI}>
          Save Evaluator Settings
        </Button>
      </section>

      <section className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Local DB & Backup (Pre-Firebase)
        </h3>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          Questions come from{" "}
          <code>src/data/wordpress_interview_study_guide.json</code>. Practice
          attempts, scores, and checklist progress are stored locally via{" "}
          <code>PracticeProgressRepository</code> so you can swap to Firebase
          later or export JSON backups now.
        </p>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleDownloadBackup}>
            <Download className="h-4 w-4" />
            Export Progress JSON
          </Button>
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800">
            <Upload className="h-4 w-4" />
            <span>Import Progress JSON</span>
            <input
              type="file"
              accept="application/json"
              onChange={handleFileImport}
              className="hidden"
            />
          </label>
        </div>

        <div className="pt-2">
          {!confirmClear ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmClear(true)}
              className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="h-4 w-4" />
              Reset All Practice History
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 dark:border-rose-900 dark:bg-rose-950/40">
              <span className="text-xs font-medium text-rose-800 dark:text-rose-200">
                Clear all saved scores, attempts, and checklist items?
              </span>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                  setStatusMessage("All local practice progress cleared.");
                }}
              >
                Confirm Reset
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      </section>

      {statusMessage ? (
        <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          {statusMessage}
        </p>
      ) : null}
    </div>
  );
}

export function SettingsDrawer({
  open,
  onClose,
  ...rest
}: SettingsDrawerProps) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Evaluator & Data Settings"
      subtitle="Hybrid offline/AI scoring and JSON backup (Firebase-ready)"
    >
      {open ? <SettingsDrawerContent {...rest} /> : null}
    </Drawer>
  );
}
