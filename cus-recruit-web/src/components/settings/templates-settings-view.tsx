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
import { btnPrimary, btnSecondary, inputClass } from "@/lib/ui";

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

  return (
    <div className="animate-fade-up relative mx-auto w-full max-w-6xl space-y-6">
      <div className="pointer-events-none absolute -left-28 top-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-40 h-64 w-64 rounded-full bg-secondary blur-3xl" />

      {/* Hero */}
      <section className="relative overflow-hidden rounded-[28px] border border-border/70 bg-surface shadow-[0_24px_80px_-40px_rgba(var(--shadow-color),0.55)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-linear-to-br from-primary/14 via-transparent to-secondary/40"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent"
        />

        <div className="relative px-6 py-7 sm:px-8 sm:py-9">
          <Link
            href="/dashboard/settings"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground/55 transition hover:text-primary"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Settings
          </Link>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                Company library
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Templates
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-foreground/55 sm:text-base">
                Curate the emails and documents your hiring team sends from{" "}
                <span className="font-medium text-foreground/75">
                  {tenant?.name || "this company"}
                </span>
                . Disable applies to every employee in the workspace.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="rounded-2xl border border-border/70 bg-surface/80 px-4 py-3 backdrop-blur">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-foreground/40">
                  Emails live
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-primary">
                  {enabledEmailCount}
                  <span className="text-sm font-medium text-foreground/35">
                    /{emailTemplates.length}
                  </span>
                </p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-surface/80 px-4 py-3 backdrop-blur">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-foreground/40">
                  Docs live
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                  {enabledDocCount}
                  <span className="text-sm font-medium text-foreground/35">
                    /{documentTemplates.length}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-2xl bg-muted/60 p-1 ring-1 ring-border/60">
              {(
                [
                  { key: "email", label: "Email templates" },
                  { key: "documents", label: "Document templates" },
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                    tab === item.key
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-foreground/55 hover:text-foreground"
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
                    setEditingEmailId(created.id);
                  }}
                  className={`${btnSecondary} text-sm`}
                >
                  Add email
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const created = emptyDocument();
                    setDocumentTemplates((prev) => [created, ...prev]);
                    setEditingDocId(created.id);
                  }}
                  className={`${btnSecondary} text-sm`}
                >
                  Add document
                </button>
              )}
              <button
                type="button"
                disabled={saving || loading}
                onClick={() => void saveEdits()}
                className={`${btnPrimary} text-sm`}
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}
      {success ? (
        <div className="rounded-2xl border border-primary/20 bg-secondary px-4 py-3 text-sm text-primary">
          {success}
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-3xl bg-muted/60" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3">
          {tab === "email"
            ? emailTemplates.map((template) => {
                const open = editingEmailId === template.id;
                const busy = togglingId === template.id;
                return (
                  <article
                    key={template.id}
                    className={`overflow-hidden rounded-3xl border bg-surface transition ${
                      template.enabled
                        ? "border-border/70 shadow-sm"
                        : "border-border/40 opacity-80"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 sm:px-6">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-semibold text-foreground">
                            {template.label}
                          </h2>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                              CATEGORY_TONE[template.category] ?? CATEGORY_TONE.General
                            }`}
                          >
                            {template.category}
                          </span>
                          {template.isCustom ? (
                            <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                              Custom
                            </span>
                          ) : (
                            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-foreground/40">
                              Built-in
                            </span>
                          )}
                          {!template.enabled ? (
                            <span className="rounded-md bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-600 dark:text-rose-300">
                              Disabled company-wide
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 truncate text-sm text-foreground/45">
                          {template.subject}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={template.enabled}
                          disabled={busy || saving}
                          onClick={() => void toggleEmailEnabled(template)}
                          className={`relative h-8 w-14 rounded-full transition ${
                            template.enabled ? "bg-primary" : "bg-muted ring-1 ring-border"
                          } disabled:opacity-60`}
                          title={
                            template.enabled
                              ? "Disable for all employees"
                              : "Enable for all employees"
                          }
                        >
                          <span
                            className={`absolute top-1 left-1 h-6 w-6 rounded-full bg-white shadow transition ${
                              template.enabled ? "translate-x-6" : "translate-x-0"
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingEmailId(open ? null : template.id)}
                          className={`${btnSecondary} px-3 py-1.5 text-xs`}
                        >
                          {open ? "Close" : "Edit"}
                        </button>
                      </div>
                    </div>

                    {open ? (
                      <div className="space-y-4 border-t border-border/60 bg-muted/15 px-5 py-5 sm:px-6">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-xs font-medium text-foreground/60">
                              Label
                            </label>
                            <input
                              className={inputClass}
                              value={template.label}
                              onChange={(e) =>
                                updateEmail(template.id, { label: e.target.value })
                              }
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block text-xs font-medium text-foreground/60">
                              Category
                            </label>
                            <select
                              className={inputClass}
                              value={template.category}
                              onChange={(e) =>
                                updateEmail(template.id, { category: e.target.value })
                              }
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
                          <label className="mb-1.5 block text-xs font-medium text-foreground/60">
                            Subject
                          </label>
                          <input
                            className={inputClass}
                            value={template.subject}
                            onChange={(e) =>
                              updateEmail(template.id, { subject: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <label className="block text-xs font-medium text-foreground/60">
                              Body
                            </label>
                            <button
                              type="button"
                              disabled={
                                generatingEmailId === template.id ||
                                !template.label.trim() ||
                                !template.subject.trim()
                              }
                              onClick={() => void generateEmailBody(template)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary transition hover:bg-primary/15 disabled:opacity-50"
                            >
                              <SparkleIcon className="h-3.5 w-3.5" />
                              {generatingEmailId === template.id
                                ? "Generating…"
                                : "AI Generate"}
                            </button>
                          </div>
                          <textarea
                            className={`${inputClass} min-h-44 resize-y leading-relaxed`}
                            value={template.body}
                            disabled={generatingEmailId === template.id}
                            onChange={(e) =>
                              updateEmail(template.id, { body: e.target.value })
                            }
                          />
                          <p className="mt-1.5 text-[11px] text-foreground/40">
                            Placeholders: {"{{candidateName}}"}, {"{{jobTitle}}"},{" "}
                            {"{{companyName}}"}, {"{{senderName}}"}
                          </p>
                        </div>
                      </div>
                    ) : null}
                  </article>
                );
              })
            : documentTemplates.map((template) => {
                const open = editingDocId === template.id;
                const busy = togglingId === template.id;
                return (
                  <article
                    key={template.id}
                    className={`overflow-hidden rounded-3xl border bg-surface transition ${
                      template.enabled
                        ? "border-border/70 shadow-sm"
                        : "border-border/40 opacity-80"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 sm:px-6">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-semibold text-foreground">
                            {template.label}
                          </h2>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                              CATEGORY_TONE[template.category] ?? CATEGORY_TONE.General
                            }`}
                          >
                            {template.category}
                          </span>
                          {template.fileUrl ? (
                            <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                              File
                            </span>
                          ) : (
                            <span className="rounded-md bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-300">
                              Text
                            </span>
                          )}
                          {!template.enabled ? (
                            <span className="rounded-md bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-600 dark:text-rose-300">
                              Disabled company-wide
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-sm text-foreground/45">
                          {template.description || template.fileName || "Document template"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={template.enabled}
                          disabled={busy || saving}
                          onClick={() => void toggleDocumentEnabled(template)}
                          className={`relative h-8 w-14 rounded-full transition ${
                            template.enabled ? "bg-primary" : "bg-muted ring-1 ring-border"
                          } disabled:opacity-60`}
                        >
                          <span
                            className={`absolute top-1 left-1 h-6 w-6 rounded-full bg-white shadow transition ${
                              template.enabled ? "translate-x-6" : "translate-x-0"
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingDocId(open ? null : template.id)}
                          className={`${btnSecondary} px-3 py-1.5 text-xs`}
                        >
                          {open ? "Close" : "Edit"}
                        </button>
                      </div>
                    </div>

                    {open ? (
                      <div className="space-y-4 border-t border-border/60 bg-muted/15 px-5 py-5 sm:px-6">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-xs font-medium text-foreground/60">
                              Label
                            </label>
                            <input
                              className={inputClass}
                              value={template.label}
                              onChange={(e) =>
                                updateDocument(template.id, { label: e.target.value })
                              }
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block text-xs font-medium text-foreground/60">
                              Category
                            </label>
                            <select
                              className={inputClass}
                              value={template.category}
                              onChange={(e) =>
                                updateDocument(template.id, {
                                  category: e.target.value,
                                })
                              }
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
                          <label className="mb-1.5 block text-xs font-medium text-foreground/60">
                            Description
                          </label>
                          <input
                            className={inputClass}
                            value={template.description}
                            onChange={(e) =>
                              updateDocument(template.id, {
                                description: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="rounded-2xl border border-border/60 bg-surface p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-semibold text-foreground/70">
                                Optional file upload
                              </p>
                              <p className="mt-0.5 text-[11px] text-foreground/45">
                                Upload a PDF/DOC to send the real file instead of generated text.
                              </p>
                              {template.fileName ? (
                                <p className="mt-1 text-xs text-primary">{template.fileName}</p>
                              ) : null}
                            </div>
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                disabled={uploadingDocId === template.id}
                                onClick={() => handleUploadClick(template.id)}
                                className={`${btnSecondary} px-3 py-1.5 text-xs`}
                              >
                                {uploadingDocId === template.id
                                  ? "Uploading…"
                                  : template.fileUrl
                                    ? "Replace file"
                                    : "Upload file"}
                              </button>
                              {template.fileUrl ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDocument(template.id, {
                                      fileUrl: null,
                                      fileName: `${template.label.replace(/\s+/g, "_")}.txt`,
                                      mimeType: "text/plain",
                                    })
                                  }
                                  className="rounded-xl px-3 py-1.5 text-xs font-medium text-foreground/55 hover:bg-muted"
                                >
                                  Clear file
                                </button>
                              ) : null}
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-medium text-foreground/60">
                            Text content
                          </label>
                          <textarea
                            className={`${inputClass} min-h-44 resize-y leading-relaxed`}
                            value={template.content}
                            onChange={(e) =>
                              updateDocument(template.id, { content: e.target.value })
                            }
                          />
                          <p className="mt-1.5 text-[11px] text-foreground/40">
                            Placeholders: {"{{candidateName}}"}, {"{{jobTitle}}"},{" "}
                            {"{{companyName}}"}, {"{{senderName}}"}, {"{{date}}"}
                          </p>
                        </div>
                      </div>
                    ) : null}
                  </article>
                );
              })}
        </div>
      )}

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
