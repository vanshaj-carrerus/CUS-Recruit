"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { useSession } from "@/hooks/use-session";
import { uploadFileToR2 } from "@/lib/client-r2-upload";
import {
  createTemplateId,
  DOCUMENT_TEMPLATE_CATEGORIES,
  type ManagedDocumentTemplate,
  type ManagedEmailTemplate,
} from "@/lib/tenant-templates";
import { SETTINGS_COLUMN, SettingsHeader } from "@/components/settings/settings-header";

type TabKey = "email" | "documents";

const EMAIL_CATEGORIES = [
  "Screening",
  "Interview",
  "Offer",
  "Hired",
  "Status",
  "General",
] as const;

const MAX_DOC_BYTES = 15 * 1024 * 1024;

const CARD = "rounded-2xl border border-transparent bg-surface dark:border-border";
const BTN_PRIMARY =
  "inline-flex h-[34px] items-center justify-center rounded-lg bg-[#9365FF] px-4 text-[12.5px] font-medium text-white transition hover:bg-[#7f4dff] disabled:opacity-60";
const BTN_GHOST =
  "inline-flex h-[34px] items-center justify-center rounded-lg border border-border bg-surface px-4 text-[12.5px] font-medium text-foreground transition hover:bg-muted disabled:opacity-60";
const BTN_GHOST_SM =
  "inline-flex h-[30px] items-center justify-center rounded-lg border border-border bg-surface px-3 text-[12px] font-medium text-foreground transition hover:bg-muted disabled:opacity-60";
const FIELD =
  "h-[36px] w-full rounded-lg border border-border bg-surface px-3 text-[12.5px] text-foreground outline-none transition focus:border-[#9365FF] focus:ring-[3px] focus:ring-[#9365FF]/15 disabled:opacity-60";
const LABEL = "mb-1.5 block text-[12px] font-semibold text-foreground";
const LAVENDER_CHIP = "bg-[#EEEAFD] text-[#9365FF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]";
const DISABLED_CHIP = "bg-[#FDE6E6] text-[#D93636] dark:bg-[#D93636]/15 dark:text-[#F87171]";

type EditorSnapshot =
  | { kind: "email"; item: ManagedEmailTemplate; isNew?: boolean }
  | { kind: "doc"; item: ManagedDocumentTemplate; isNew?: boolean };

const CATEGORY_TONE: Record<string, string> = {
  Screening: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  Interview: "bg-primary/12 text-primary",
  Offer: "bg-amber-500/12 text-amber-800 dark:text-amber-300",
  Hired: "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
  Status: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
  Legal: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
  Onboarding: "bg-teal-500/12 text-teal-800 dark:text-teal-300",
  General: "bg-muted text-foreground/55",
};

function emptyEmail(): ManagedEmailTemplate {
  return {
    id: createTemplateId("email"),
    label: "Custom email",
    category: "General",
    subject: "Regarding your {{jobTitle}} application",
    body: `Hi {{candidateName}},\n\n`,
    enabled: true,
    isCustom: true,
  };
}

function emptyDocument(): ManagedDocumentTemplate {
  return {
    id: createTemplateId("doc"),
    label: "Custom document",
    category: "General",
    description: "",
    content: `{{companyName}}\n\nPrepared for {{candidateName}}\nRole: {{jobTitle}}\nDate: {{date}}\n\n`,
    fileUrl: null,
    fileName: "Custom_Document.txt",
    mimeType: "text/plain",
    enabled: true,
    isCustom: true,
  };
}

function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z"
      />
    </svg>
  );
}

export function TemplatesSettingsView() {
  const router = useRouter();
  const { user, tenant, loading: sessionLoading } = useSession();
  const isAdmin = user?.role === "tenant_admin";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<TabKey>("email");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [uploadingDocId, setUploadingDocId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [emailTemplates, setEmailTemplates] = useState<ManagedEmailTemplate[]>([]);
  const [documentTemplates, setDocumentTemplates] = useState<ManagedDocumentTemplate[]>(
    [],
  );
  const [editingEmailId, setEditingEmailId] = useState<string | null>(null);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);
  const [generatingEmailId, setGeneratingEmailId] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<EditorSnapshot | null>(null);

  useEffect(() => {
    if (!sessionLoading && !isAdmin) {
      router.replace("/dashboard/settings");
    }
  }, [sessionLoading, isAdmin, router]);

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch("/api/tenant/templates");
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.message ?? "Failed to load templates.");
        }
        if (!cancelled) {
          setEmailTemplates(payload.emailTemplates ?? []);
          setDocumentTemplates(payload.documentTemplates ?? []);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error ? loadError.message : "Failed to load templates.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const enabledEmailCount = useMemo(
    () => emailTemplates.filter((t) => t.enabled).length,
    [emailTemplates],
  );
  const enabledDocCount = useMemo(
    () => documentTemplates.filter((t) => t.enabled).length,
    [documentTemplates],
  );

  const persistAll = async (next: {
    emailTemplates: ManagedEmailTemplate[];
    documentTemplates: ManagedDocumentTemplate[];
  }) => {
    const response = await fetch("/api/tenant/templates", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        emailTemplates: next.emailTemplates,
        documentTemplates: next.documentTemplates,
      }),
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message ?? "Failed to save templates.");
    }
    setEmailTemplates(payload.emailTemplates ?? next.emailTemplates);
    setDocumentTemplates(payload.documentTemplates ?? next.documentTemplates);
    return payload as {
      emailTemplates?: ManagedEmailTemplate[];
      documentTemplates?: ManagedDocumentTemplate[];
      message?: string;
    };
  };

  const saveEdits = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await persistAll({ emailTemplates, documentTemplates });
      setSuccess("Company templates saved for every teammate in this workspace.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  const toggleEmailEnabled = async (template: ManagedEmailTemplate) => {
    const nextEnabled = !template.enabled;
    const nextEmails = emailTemplates.map((item) =>
      item.id === template.id ? { ...item, enabled: nextEnabled } : item,
    );
    setEmailTemplates(nextEmails);
    setTogglingId(template.id);
    setError(null);
    setSuccess(null);
    try {
      await persistAll({
        emailTemplates: nextEmails,
        documentTemplates,
      });
      setSuccess(
        nextEnabled
          ? `"${template.label}" template enabled for the company.`
          : `"${template.label}" template disabled for the company.`,
      );
    } catch (toggleError) {
      setEmailTemplates(emailTemplates);
      setError(
        toggleError instanceof Error
          ? toggleError.message
          : "Could not update template status.",
      );
    } finally {
      setTogglingId(null);
    }
  };

  const toggleDocumentEnabled = async (template: ManagedDocumentTemplate) => {
    const nextEnabled = !template.enabled;
    const nextDocs = documentTemplates.map((item) =>
      item.id === template.id ? { ...item, enabled: nextEnabled } : item,
    );
    setDocumentTemplates(nextDocs);
    setTogglingId(template.id);
    setError(null);
    setSuccess(null);
    try {
      await persistAll({
        emailTemplates,
        documentTemplates: nextDocs,
      });
      setSuccess(
        nextEnabled
          ? `"${template.label}" template enabled for the company.`
          : `"${template.label}" template disabled for the company.`,
      );
    } catch (toggleError) {
      setDocumentTemplates(documentTemplates);
      setError(
        toggleError instanceof Error
          ? toggleError.message
          : "Could not update template status.",
      );
    } finally {
      setTogglingId(null);
    }
  };

  const updateEmail = (id: string, patch: Partial<ManagedEmailTemplate>) => {
    setEmailTemplates((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const updateDocument = (id: string, patch: Partial<ManagedDocumentTemplate>) => {
    setDocumentTemplates((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const generateEmailBody = async (template: ManagedEmailTemplate) => {
    const label = template.label.trim();
    const subject = template.subject.trim();

    if (!label) {
      setError("Enter a label before generating with AI.");
      setSuccess(null);
      return;
    }
    if (!subject) {
      setError("Enter a subject before generating with AI.");
      setSuccess(null);
      return;
    }

    const hasMeaningfulBody =
      template.body.trim().length > 0 &&
      template.body.trim() !== "Hi {{candidateName}},";

    if (
      hasMeaningfulBody &&
      !window.confirm("Replace the current body with an AI-generated template?")
    ) {
      return;
    }

    setGeneratingEmailId(template.id);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/ai/email-template", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          subject,
          category: template.category,
          notes: hasMeaningfulBody ? template.body : undefined,
        }),
      });
      const payload = (await response.json()) as {
        body?: string;
        error?: string;
        message?: string;
      };

      if (!response.ok || !payload.body?.trim()) {
        throw new Error(
          payload.error ?? payload.message ?? "Failed to generate email template.",
        );
      }

      updateEmail(template.id, { body: payload.body.trim() });
      setSuccess("Email body generated with AI. Save when you are ready.");
    } catch (generateError) {
      setError(
        generateError instanceof Error
          ? generateError.message
          : "Failed to generate email template.",
      );
    } finally {
      setGeneratingEmailId(null);
    }
  };

  const handleUploadClick = (docId: string) => {
    setUploadTargetId(docId);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    const docId = uploadTargetId;
    event.target.value = "";
    setUploadTargetId(null);
    if (!file || !docId) return;

    if (file.size > MAX_DOC_BYTES) {
      setError("File must be 15MB or smaller.");
      return;
    }

    setUploadingDocId(docId);
    setError(null);
    try {
      const uploaded = await uploadFileToR2(file, { folder: "tenant-docs" });
      updateDocument(docId, {
        fileUrl: uploaded.publicUrl,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
      });
      setSuccess(`Uploaded ${file.name}. Save to keep this file on the template.`);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploadingDocId(null);
    }
  };

  if (sessionLoading || !isAdmin) {
    return null;
  }

  const editingEmail = tab === "email" ? emailTemplates.find((t) => t.id === editingEmailId) : undefined;
  const editingDoc = tab === "documents" ? documentTemplates.find((t) => t.id === editingDocId) : undefined;

  const openEmail = (template: ManagedEmailTemplate) => {
    setSnapshot({ kind: "email", item: { ...template } });
    setEditingEmailId(template.id);
  };
  const openDoc = (template: ManagedDocumentTemplate) => {
    setSnapshot({ kind: "doc", item: { ...template } });
    setEditingDocId(template.id);
  };
  const closeEditor = () => {
    setEditingEmailId(null);
    setEditingDocId(null);
    setSnapshot(null);
  };
  const cancelEditor = () => {
    if (snapshot?.kind === "email") {
      const original = snapshot.item;
      setEmailTemplates((prev) =>
        snapshot.isNew ? prev.filter((t) => t.id !== original.id) : prev.map((t) => (t.id === original.id ? original : t)),
      );
    } else if (snapshot?.kind === "doc") {
      const original = snapshot.item;
      setDocumentTemplates((prev) =>
        snapshot.isNew ? prev.filter((t) => t.id !== original.id) : prev.map((t) => (t.id === original.id ? original : t)),
      );
    }
    closeEditor();
  };
  const saveAndClose = async () => {
    await saveEdits();
    closeEditor();
  };

  const backToList = (
    <button
      type="button"
      onClick={closeEditor}
      className="inline-flex items-center gap-1 text-[12px] font-semibold text-foreground transition hover:text-[#9365FF]"
    >
      <ChevronLeft />
      Templates
    </button>
  );

  return (
    <div className={SETTINGS_COLUMN}>
      <SettingsHeader />

      {/* Hero */}
      <section className={`${CARD} mt-5 p-5 sm:p-7`}>
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-[460px]">
            <Link
              href="/dashboard/settings"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-foreground transition hover:text-[#9365FF]"
            >
              <ChevronLeft />
              Settings
            </Link>
            <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9365FF]">
              Company library
            </p>
            <h1 className="mt-1 text-[30px] font-bold leading-tight tracking-[-0.03em] text-foreground">
              Templates
            </h1>
            <p className="mt-2 text-[12.5px] leading-[1.6] text-foreground/60">
              Curate the emails and documents your hiring team sends from{" "}
              <span className="font-semibold text-foreground">{tenant?.name || "this company"}</span>. Disable
              applies to every employee in the workspace.
            </p>
          </div>

          <div className="flex gap-2">
            {(
              [
                ["Emails live", enabledEmailCount, emailTemplates.length],
                ["Docs live", enabledDocCount, documentTemplates.length],
              ] as const
            ).map(([label, live, total]) => (
              <div key={label} className="min-w-[88px] rounded-lg border border-border px-4 py-2.5 text-center">
                <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-foreground/55">{label}</p>
                <p className="mt-1 text-[20px] font-bold leading-none text-foreground tabular-nums">
                  {live}
                  <span className="text-[12px] font-normal text-foreground/35">/{total}</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="inline-flex gap-1 rounded-full bg-[#EFEDF8] p-1 dark:bg-white/5">
            {(
              [
                { key: "email", label: "Email templates" },
                { key: "documents", label: "Document templates" },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setTab(item.key);
                  closeEditor();
                }}
                className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-medium transition ${
                  tab === item.key
                    ? "bg-[#9365FF] text-white shadow-[0_6px_14px_-6px_rgba(147,101,255,0.7)]"
                    : "bg-surface text-foreground hover:text-[#9365FF]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex flex-wrap gap-2">
            {tab === "email" ? (
              <button
                type="button"
                onClick={() => {
                  const created = emptyEmail();
                  setEmailTemplates((prev) => [created, ...prev]);
                  setSnapshot({ kind: "email", item: created, isNew: true });
                  setEditingEmailId(created.id);
                }}
                className={BTN_GHOST}
              >
                Add email
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const created = emptyDocument();
                  setDocumentTemplates((prev) => [created, ...prev]);
                  setSnapshot({ kind: "doc", item: created, isNew: true });
                  setEditingDocId(created.id);
                }}
                className={BTN_GHOST}
              >
                Add document
              </button>
            )}
            <button
              type="button"
              disabled={saving || loading}
              onClick={() => void saveEdits()}
              className={BTN_PRIMARY}
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </section>

      {error ? (
        <div className="mt-4 rounded-xl bg-[#FFF2F2] px-4 py-2.5 text-[12.5px] text-[#D93636] dark:bg-[#D93636]/15 dark:text-[#F87171]">
          {error}
        </div>
      ) : null}
      {success ? (
        <div className="mt-4 rounded-xl bg-[#EEEAFD] px-4 py-2.5 text-[12.5px] text-[#7C4DFF] dark:bg-[#9365FF]/15 dark:text-[#C4B5FD]">
          {success}
        </div>
      ) : null}

      <div className="mt-4">
        {loading ? (
          <div className="grid gap-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[68px] animate-pulse rounded-2xl bg-muted/60" />
            ))}
          </div>
        ) : editingEmail ? (
          /* ── Email editor ── */
          <section className={`${CARD} p-5 sm:p-7`}>
            {backToList}
            <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-[19px] font-bold tracking-[-0.01em] text-foreground">{editingEmail.label}</h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Chip className={CATEGORY_TONE[editingEmail.category] ?? CATEGORY_TONE.General}>
                    {editingEmail.category}
                  </Chip>
                  <Chip className={editingEmail.isCustom ? LAVENDER_CHIP : "bg-muted text-foreground/50"}>
                    {editingEmail.isCustom ? "Custom" : "Built-in"}
                  </Chip>
                  {!editingEmail.enabled && <Chip className={DISABLED_CHIP}>Disabled company-wide</Chip>}
                </div>
                <p className="mt-2 text-[11.5px] text-foreground/55">{editingEmail.subject}</p>
              </div>
              <div className="flex items-center gap-3">
                <Toggle
                  on={editingEmail.enabled}
                  disabled={togglingId === editingEmail.id || saving}
                  onClick={() => void toggleEmailEnabled(editingEmail)}
                />
                <button type="button" onClick={closeEditor} className={BTN_GHOST_SM}>
                  Close
                </button>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL}>Label</label>
                  <input
                    className={FIELD}
                    value={editingEmail.label}
                    onChange={(e) => updateEmail(editingEmail.id, { label: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL}>Category</label>
                  <select
                    className={FIELD}
                    value={editingEmail.category}
                    onChange={(e) => updateEmail(editingEmail.id, { category: e.target.value })}
                  >
                    {EMAIL_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className={LABEL}>Subject</label>
                <input
                  className={FIELD}
                  value={editingEmail.subject}
                  onChange={(e) => updateEmail(editingEmail.id, { subject: e.target.value })}
                />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="text-[12px] font-semibold text-foreground">Body</label>
                  <button
                    type="button"
                    disabled={
                      generatingEmailId === editingEmail.id ||
                      !editingEmail.label.trim() ||
                      !editingEmail.subject.trim()
                    }
                    onClick={() => void generateEmailBody(editingEmail)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-medium transition hover:opacity-85 disabled:opacity-50 ${LAVENDER_CHIP}`}
                  >
                    <SparkleIcon className="h-3 w-3" />
                    {generatingEmailId === editingEmail.id ? "Generating…" : "AI Generate"}
                  </button>
                </div>
                <textarea
                  className={`${FIELD} h-auto min-h-[200px] resize-y py-3 leading-[1.9]`}
                  value={editingEmail.body}
                  disabled={generatingEmailId === editingEmail.id}
                  onChange={(e) => updateEmail(editingEmail.id, { body: e.target.value })}
                />
                <p className="mt-1.5 text-[10.5px] text-foreground/40">
                  Placeholders: {"{{candidateName}}"}, {"{{jobTitle}}"}, {"{{companyName}}"}, {"{{senderName}}"}
                </p>
              </div>
            </div>

            <div className="mt-10 flex justify-end gap-2">
              <button type="button" onClick={cancelEditor} className={BTN_GHOST}>
                Cancel
              </button>
              <button type="button" disabled={saving} onClick={() => void saveAndClose()} className={BTN_PRIMARY}>
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </section>
        ) : editingDoc ? (
          /* ── Document editor ── */
          <section className={`${CARD} p-5 sm:p-7`}>
            {backToList}
            <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-[19px] font-bold tracking-[-0.01em] text-foreground">{editingDoc.label}</h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Chip className={CATEGORY_TONE[editingDoc.category] ?? CATEGORY_TONE.General}>
                    {editingDoc.category}
                  </Chip>
                  <Chip className="bg-muted text-foreground/50">{editingDoc.fileUrl ? "File" : "Text"}</Chip>
                  {!editingDoc.enabled && <Chip className={DISABLED_CHIP}>Disabled company-wide</Chip>}
                </div>
                <p className="mt-2 text-[11.5px] text-foreground/55">
                  {editingDoc.description || editingDoc.fileName || "Document template"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Toggle
                  on={editingDoc.enabled}
                  disabled={togglingId === editingDoc.id || saving}
                  onClick={() => void toggleDocumentEnabled(editingDoc)}
                />
                <button type="button" onClick={closeEditor} className={BTN_GHOST_SM}>
                  Close
                </button>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL}>Label</label>
                  <input
                    className={FIELD}
                    value={editingDoc.label}
                    onChange={(e) => updateDocument(editingDoc.id, { label: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL}>Category</label>
                  <select
                    className={FIELD}
                    value={editingDoc.category}
                    onChange={(e) => updateDocument(editingDoc.id, { category: e.target.value })}
                  >
                    {DOCUMENT_TEMPLATE_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className={LABEL}>Description</label>
                <input
                  className={FIELD}
                  value={editingDoc.description}
                  onChange={(e) => updateDocument(editingDoc.id, { description: e.target.value })}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border px-3.5 py-3">
                <div>
                  <p className="text-[12px] font-semibold text-foreground">Optional file upload</p>
                  <p className="mt-0.5 text-[10.5px] text-foreground/50">
                    Upload a PDF/DOC to send the real file instead of generated text.
                  </p>
                  {editingDoc.fileName ? (
                    <p className="mt-1 text-[11px] font-medium text-[#9365FF]">{editingDoc.fileName}</p>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={uploadingDocId === editingDoc.id}
                    onClick={() => handleUploadClick(editingDoc.id)}
                    className={BTN_GHOST_SM}
                  >
                    {uploadingDocId === editingDoc.id ? "Uploading…" : editingDoc.fileUrl ? "Replace file" : "Upload file"}
                  </button>
                  {editingDoc.fileUrl ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateDocument(editingDoc.id, {
                          fileUrl: null,
                          fileName: `${editingDoc.label.replace(/\s+/g, "_")}.txt`,
                          mimeType: "text/plain",
                        })
                      }
                      className="h-[30px] rounded-lg px-3 text-[12px] font-medium text-foreground/55 transition hover:bg-muted"
                    >
                      Clear file
                    </button>
                  ) : null}
                </div>
              </div>
              <div>
                <label className={LABEL}>Text content</label>
                <textarea
                  className={`${FIELD} h-auto min-h-[200px] resize-y py-3 leading-[1.9]`}
                  value={editingDoc.content}
                  onChange={(e) => updateDocument(editingDoc.id, { content: e.target.value })}
                />
                <p className="mt-1.5 text-[10.5px] text-foreground/40">
                  Placeholders: {"{{candidateName}}"}, {"{{jobTitle}}"}, {"{{companyName}}"}, {"{{senderName}}"},{" "}
                  {"{{date}}"}
                </p>
              </div>
            </div>

            <div className="mt-10 flex justify-end gap-2">
              <button type="button" onClick={cancelEditor} className={BTN_GHOST}>
                Cancel
              </button>
              <button type="button" disabled={saving} onClick={() => void saveAndClose()} className={BTN_PRIMARY}>
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </section>
        ) : (
          /* ── List ── */
          <div className="grid gap-3">
            {tab === "email"
              ? emailTemplates.map((template) => (
                  <TemplateRow
                    key={template.id}
                    title={template.label}
                    subtitle={template.subject}
                    enabled={template.enabled}
                    busy={togglingId === template.id || saving}
                    onToggle={() => void toggleEmailEnabled(template)}
                    onEdit={() => openEmail(template)}
                    chips={
                      <>
                        <Chip className={CATEGORY_TONE[template.category] ?? CATEGORY_TONE.General}>
                          {template.category}
                        </Chip>
                        <Chip className={template.isCustom ? LAVENDER_CHIP : "bg-muted text-foreground/50"}>
                          {template.isCustom ? "Custom" : "Built-in"}
                        </Chip>
                        {!template.enabled && <Chip className={DISABLED_CHIP}>Disabled</Chip>}
                      </>
                    }
                  />
                ))
              : documentTemplates.map((template) => (
                  <TemplateRow
                    key={template.id}
                    title={template.label}
                    subtitle={template.description || template.fileName || "Document template"}
                    enabled={template.enabled}
                    busy={togglingId === template.id || saving}
                    onToggle={() => void toggleDocumentEnabled(template)}
                    onEdit={() => openDoc(template)}
                    chips={
                      <>
                        <Chip className={CATEGORY_TONE[template.category] ?? CATEGORY_TONE.General}>
                          {template.category}
                        </Chip>
                        <Chip className="bg-muted text-foreground/50">{template.fileUrl ? "File" : "Text"}</Chip>
                        {!template.enabled && <Chip className={DISABLED_CHIP}>Disabled</Chip>}
                      </>
                    }
                  />
                ))}
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf,.doc,.docx,.txt,.csv,.png,.jpg,.jpeg,.webp"
        onChange={(e) => void handleFileChange(e)}
      />
    </div>
  );
}

function ChevronLeft() {
  return (
    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function Chip({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={`rounded px-1.5 py-[2px] text-[9px] font-semibold uppercase tracking-[0.04em] ${className}`}>
      {children}
    </span>
  );
}

function Toggle({ on, disabled, onClick }: { on: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={onClick}
      title={on ? "Disable for all employees" : "Enable for all employees"}
      className={`relative h-[18px] w-[32px] shrink-0 rounded-full transition disabled:opacity-60 ${
        on ? "bg-[#9365FF]" : "bg-[#E4E5EA] dark:bg-white/15"
      }`}
    >
      <span
        className={`absolute left-[2px] top-[2px] h-[14px] w-[14px] rounded-full bg-white shadow-sm transition ${
          on ? "translate-x-[14px]" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function TemplateRow({
  title,
  subtitle,
  chips,
  enabled,
  busy,
  onToggle,
  onEdit,
}: {
  title: string;
  subtitle: string;
  chips: React.ReactNode;
  enabled: boolean;
  busy: boolean;
  onToggle: () => void;
  onEdit: () => void;
}) {
  return (
    <article
      className={`${CARD} flex flex-wrap items-center justify-between gap-4 px-4 py-3 transition sm:px-5 ${
        enabled ? "" : "opacity-75"
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[15px] font-bold tracking-[-0.01em] text-foreground">{title}</h2>
          {chips}
        </div>
        <p className="mt-1 truncate text-[11.5px] text-foreground/55">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        <Toggle on={enabled} disabled={busy} onClick={onToggle} />
        <button type="button" onClick={onEdit} className={BTN_GHOST_SM}>
          Edit
        </button>
      </div>
    </article>
  );
}
