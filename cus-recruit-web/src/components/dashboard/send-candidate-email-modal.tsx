"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { fillEmailTemplate, type EmailTemplateId } from "@/lib/candidate-actions";
import { uploadFileToR2 } from "@/lib/client-r2-upload";
import {
  getDefaultDocumentTemplates,
  getDefaultEmailTemplates,
  type ManagedDocumentTemplate,
  type ManagedEmailTemplate,
} from "@/lib/tenant-templates";
import { btnPrimary } from "@/lib/ui";

export type EmailAttachmentPayload =
  | {
      filename: string;
      contentType?: string;
      url: string;
    }
  | {
      filename: string;
      contentType?: string;
      content: string;
    }
  | {
      documentTemplateId: string;
    };

export interface SendCandidateEmailPayload {
  to: string;
  subject: string;
  body: string;
  templateId: EmailTemplateId;
  attachments: EmailAttachmentPayload[];
}

interface SendCandidateEmailModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: SendCandidateEmailPayload) => Promise<void>;
  isSubmitting: boolean;
  candidateName: string;
  candidateEmail: string;
  jobTitle?: string;
  companyName?: string;
  senderName?: string;
  error?: string | null;
}

type DraftAttachment =
  | {
      key: string;
      kind: "upload";
      filename: string;
      contentType: string;
      url: string;
      sizeLabel: string;
    }
  | {
      key: string;
      kind: "document";
      documentTemplateId: string;
      filename: string;
      label: string;
    };

const DEFAULT_TEMPLATE = "acknowledgment";
const MAX_ATTACHMENTS = 8;
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function buildFilled(
  template: ManagedEmailTemplate,
  vars: {
    candidateName: string;
    jobTitle: string;
    companyName: string;
    senderName?: string;
  },
) {
  return {
    subject: fillEmailTemplate(template.subject, vars),
    body: fillEmailTemplate(template.body, vars),
  };
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
  );
}

function PaperclipIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
      />
    </svg>
  );
}

export function SendCandidateEmailModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  candidateName,
  candidateEmail,
  jobTitle = "the open role",
  companyName = "our company",
  senderName,
  error = null,
}: SendCandidateEmailModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [emailTemplates, setEmailTemplates] = useState<ManagedEmailTemplate[]>(
    () => getDefaultEmailTemplates(),
  );
  const [documentTemplates, setDocumentTemplates] = useState<ManagedDocumentTemplate[]>(
    () => getDefaultDocumentTemplates(),
  );
  const [templateId, setTemplateId] = useState<EmailTemplateId>(DEFAULT_TEMPLATE);
  const [to, setTo] = useState(candidateEmail);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [attachments, setAttachments] = useState<DraftAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const templateVars = useMemo(
    () => ({
      candidateName: candidateName || "there",
      jobTitle: jobTitle || "the open role",
      companyName: companyName || "our company",
      senderName: senderName || "Hiring Team",
    }),
    [candidateName, jobTitle, companyName, senderName],
  );

  const enabledEmailTemplates = useMemo(
    () => emailTemplates.filter((t) => t.enabled),
    [emailTemplates],
  );

  const enabledDocumentTemplates = useMemo(
    () => documentTemplates.filter((t) => t.enabled),
    [documentTemplates],
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const template of enabledEmailTemplates) set.add(template.category);
    return ["All", ...Array.from(set)];
  }, [enabledEmailTemplates]);

  const filteredTemplates = useMemo(() => {
    if (activeCategory === "All") return enabledEmailTemplates;
    return enabledEmailTemplates.filter((t) => t.category === activeCategory);
  }, [activeCategory, enabledEmailTemplates]);

  const selectedTemplate = useMemo(
    () => enabledEmailTemplates.find((t) => t.id === templateId),
    [enabledEmailTemplates, templateId],
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    setTo(candidateEmail);
    setAttachments([]);
    setDocsOpen(false);
    setLocalError(null);
    setActiveCategory("All");

    let cancelled = false;
    setLoadingTemplates(true);

    void fetch("/api/tenant/templates")
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.message ?? "Could not load templates.");
        return payload as {
          emailTemplates?: ManagedEmailTemplate[];
          documentTemplates?: ManagedDocumentTemplate[];
        };
      })
      .then((payload) => {
        if (cancelled) return;
        const emails =
          payload.emailTemplates?.filter((t) => t.enabled) ??
          getDefaultEmailTemplates().filter((t) => t.enabled);
        const docs =
          payload.documentTemplates?.filter((t) => t.enabled) ??
          getDefaultDocumentTemplates().filter((t) => t.enabled);

        setEmailTemplates(payload.emailTemplates ?? getDefaultEmailTemplates());
        setDocumentTemplates(payload.documentTemplates ?? getDefaultDocumentTemplates());

        const initial =
          emails.find((t) => t.id === DEFAULT_TEMPLATE) ?? emails[0] ?? null;
        if (initial) {
          setTemplateId(initial.id);
          const filled = buildFilled(initial, {
            candidateName: candidateName || "there",
            jobTitle: jobTitle || "the open role",
            companyName: companyName || "our company",
            senderName: senderName || "Hiring Team",
          });
          setSubject(filled.subject);
          setBody(filled.body);
        } else {
          setTemplateId("");
          setSubject("");
          setBody("");
        }

        void docs;
      })
      .catch((loadError) => {
        if (cancelled) return;
        const defaults = getDefaultEmailTemplates();
        setEmailTemplates(defaults);
        setDocumentTemplates(getDefaultDocumentTemplates());
        const initial = defaults.find((t) => t.id === DEFAULT_TEMPLATE) ?? defaults[0];
        setTemplateId(initial.id);
        const filled = buildFilled(initial, {
          candidateName: candidateName || "there",
          jobTitle: jobTitle || "the open role",
          companyName: companyName || "our company",
          senderName: senderName || "Hiring Team",
        });
        setSubject(filled.subject);
        setBody(filled.body);
        setLocalError(
          loadError instanceof Error
            ? loadError.message
            : "Using built-in templates (workspace templates unavailable).",
        );
      })
      .finally(() => {
        if (!cancelled) setLoadingTemplates(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, candidateEmail]);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting && !uploading) onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose, isSubmitting, uploading]);

  const applyTemplate = (nextId: EmailTemplateId) => {
    const template = enabledEmailTemplates.find((t) => t.id === nextId);
    if (!template) return;
    setTemplateId(nextId);
    const filled = buildFilled(template, templateVars);
    setSubject(filled.subject);
    setBody(filled.body);
  };

  const attachDocument = (doc: ManagedDocumentTemplate) => {
    setLocalError(null);
    setAttachments((prev) => {
      if (prev.some((item) => item.kind === "document" && item.documentTemplateId === doc.id)) {
        return prev;
      }
      if (prev.length >= MAX_ATTACHMENTS) {
        setLocalError(`You can attach up to ${MAX_ATTACHMENTS} files.`);
        return prev;
      }
      return [
        ...prev,
        {
          key: `doc-${doc.id}`,
          kind: "document",
          documentTemplateId: doc.id,
          filename: doc.fileName || `${doc.label}.txt`,
          label: doc.label,
        },
      ];
    });
    setDocsOpen(false);
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setLocalError(null);

    const remaining = MAX_ATTACHMENTS - attachments.length;
    if (remaining <= 0) {
      setLocalError(`You can attach up to ${MAX_ATTACHMENTS} files.`);
      return;
    }

    const selected = Array.from(files).slice(0, remaining);
    setUploading(true);
    try {
      for (const file of selected) {
        if (file.size > MAX_UPLOAD_BYTES) {
          throw new Error(`${file.name} is larger than 15MB.`);
        }
        const uploaded = await uploadFileToR2(file, { folder: "email-attachments" });
        setAttachments((prev) => [
          ...prev,
          {
            key: `upload-${uploaded.fileKey}`,
            kind: "upload",
            filename: file.name,
            contentType: file.type || "application/octet-stream",
            url: uploaded.publicUrl,
            sizeLabel: formatBytes(file.size),
          },
        ]);
      }
    } catch (uploadError) {
      setLocalError(
        uploadError instanceof Error ? uploadError.message : "Failed to upload attachment.",
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeAttachment = (key: string) => {
    setAttachments((prev) => prev.filter((item) => item.key !== key));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!to.trim() || !subject.trim() || !body.trim() || isSubmitting || uploading) return;

    const payloadAttachments: EmailAttachmentPayload[] = attachments.map((item) => {
      if (item.kind === "document") {
        return { documentTemplateId: item.documentTemplateId };
      }
      return {
        filename: item.filename,
        contentType: item.contentType,
        url: item.url,
      };
    });

    await onSubmit({
      to: to.trim(),
      subject: subject.trim(),
      body: body.trim(),
      templateId,
      attachments: payloadAttachments,
    });
  };

  if (!open || !mounted) return null;

  const canSend = Boolean(to.trim() && subject.trim() && body.trim());
  const displayError = error || localError;

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label="Close dialog"
        disabled={isSubmitting || uploading}
        onClick={onClose}
        className="absolute inset-0 bg-background/70 backdrop-blur-xl"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="send-candidate-email-title"
        className="animate-scale-in relative z-10 flex h-[min(860px,92vh)] w-full max-w-6xl overflow-hidden rounded-[28px] border border-border/50 bg-surface shadow-[0_40px_120px_-28px_rgba(var(--shadow-color),0.7)]"
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="grid min-h-0 min-w-0 flex-1 lg:grid-cols-[280px_minmax(0,1fr)]"
        >
          {/* Template library */}
          <aside className="flex min-h-0 flex-col border-b border-border/50 bg-muted/20 lg:border-r lg:border-b-0">
            <div className="shrink-0 px-5 pt-5 pb-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/35">
                Library
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                Templates
              </h2>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {categories.map((category) => {
                  const active = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setActiveCategory(category)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                        active
                          ? "bg-foreground text-background"
                          : "bg-surface text-foreground/50 ring-1 ring-border/70 hover:text-foreground"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
              {loadingTemplates ? (
                <div className="space-y-2 px-2 py-3">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-12 animate-pulse rounded-2xl bg-muted/70" />
                  ))}
                </div>
              ) : filteredTemplates.length === 0 ? (
                <p className="px-3 py-6 text-xs leading-relaxed text-foreground/45">
                  No enabled templates. Turn them on in Settings → Templates.
                </p>
              ) : (
                filteredTemplates.map((template) => {
                  const active = template.id === templateId;
                  return (
                    <button
                      key={template.id}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => applyTemplate(template.id)}
                      className={`w-full rounded-2xl px-3.5 py-3 text-left transition ${
                        active
                          ? "bg-primary text-primary-foreground shadow-[0_10px_28px_-12px_rgba(var(--primary-shadow),0.75)]"
                          : "text-foreground/70 hover:bg-surface hover:text-foreground"
                      }`}
                    >
                      <p className="text-sm font-medium leading-snug">{template.label}</p>
                      <p
                        className={`mt-1 text-[11px] ${
                          active ? "text-primary-foreground/70" : "text-foreground/40"
                        }`}
                      >
                        {template.category}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Compose pane */}
          <div className="flex min-h-0 min-w-0 flex-col bg-surface">
            <header className="flex shrink-0 items-center justify-between gap-4 border-b border-border/40 px-5 py-4 sm:px-7">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary/80">
                  Outreach
                </p>
                <h2
                  id="send-candidate-email-title"
                  className="mt-0.5 truncate text-xl font-semibold tracking-tight text-foreground"
                >
                  New message
                </h2>
              </div>
              <button
                type="button"
                disabled={isSubmitting || uploading}
                onClick={onClose}
                className="grid h-9 w-9 shrink-0 place-content-center rounded-full text-foreground/40 transition hover:bg-muted hover:text-foreground disabled:opacity-60"
                aria-label="Close"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {displayError ? (
                <div className="mx-5 mt-4 rounded-2xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive sm:mx-7">
                  {displayError}
                </div>
              ) : null}

              {/* Recipient strip */}
              <div className="flex flex-wrap items-center gap-3 border-b border-border/40 px-5 py-4 sm:px-7">
                <div className="grid h-10 w-10 shrink-0 place-content-center rounded-full bg-secondary text-sm font-semibold text-primary">
                  {getInitials(candidateName)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{candidateName}</p>
                  <p className="truncate text-xs text-foreground/45">
                    {jobTitle}
                    {companyName ? ` · ${companyName}` : ""}
                  </p>
                </div>
                {selectedTemplate ? (
                  <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-foreground/55">
                    {selectedTemplate.label}
                  </span>
                ) : null}
              </div>

              {/* Fields */}
              <div className="divide-y divide-border/40">
                <div className="flex items-center gap-4 px-5 py-3.5 sm:px-7">
                  <label
                    htmlFor="candidate-email-to"
                    className="w-14 shrink-0 text-xs font-medium text-foreground/40"
                  >
                    To
                  </label>
                  <input
                    id="candidate-email-to"
                    type="email"
                    className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/30"
                    value={to}
                    disabled={isSubmitting}
                    onChange={(e) => setTo(e.target.value)}
                    required
                  />
                </div>
                <div className="flex items-center gap-4 px-5 py-3.5 sm:px-7">
                  <label
                    htmlFor="candidate-email-subject"
                    className="w-14 shrink-0 text-xs font-medium text-foreground/40"
                  >
                    Subject
                  </label>
                  <input
                    id="candidate-email-subject"
                    className="min-w-0 flex-1 bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-foreground/30"
                    value={subject}
                    disabled={isSubmitting}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Email subject"
                    required
                  />
                </div>
              </div>

              <div className="px-5 py-4 sm:px-7">
                <textarea
                  id="candidate-email-body"
                  className="min-h-70 w-full resize-none bg-transparent text-[15px] leading-7 text-foreground/85 outline-none placeholder:text-foreground/30"
                  value={body}
                  disabled={isSubmitting}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your message…"
                  required
                />
              </div>

              {/* Attachments */}
              <div className="border-t border-border/40 px-5 py-4 sm:px-7">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting || uploading || attachments.length >= MAX_ATTACHMENTS}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-full bg-muted/70 px-3.5 py-2 text-xs font-medium text-foreground/70 transition hover:bg-muted hover:text-foreground disabled:opacity-50"
                  >
                    <PaperclipIcon className="h-3.5 w-3.5" />
                    {uploading ? "Uploading…" : "Attach file"}
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting || uploading || attachments.length >= MAX_ATTACHMENTS}
                    onClick={() => setDocsOpen((v) => !v)}
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition disabled:opacity-50 ${
                      docsOpen
                        ? "bg-primary/15 text-primary"
                        : "bg-muted/70 text-foreground/70 hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    Document templates
                  </button>
                  {attachments.length > 0 ? (
                    <span className="ml-auto text-[11px] text-foreground/40">
                      {attachments.length} attached
                    </span>
                  ) : null}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt,.csv,.png,.jpg,.jpeg,.webp,.xls,.xlsx"
                  onChange={(e) => void handleUploadFiles(e.target.files)}
                />

                {docsOpen ? (
                  <div className="mt-3 grid max-h-44 gap-1 overflow-y-auto rounded-2xl bg-muted/30 p-2 sm:grid-cols-2">
                    {enabledDocumentTemplates.length === 0 ? (
                      <p className="col-span-full px-2 py-4 text-xs text-foreground/45">
                        No document templates enabled.
                      </p>
                    ) : (
                      enabledDocumentTemplates.map((doc) => {
                        const attached = attachments.some(
                          (item) =>
                            item.kind === "document" && item.documentTemplateId === doc.id,
                        );
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            disabled={attached || isSubmitting}
                            onClick={() => attachDocument(doc)}
                            className="rounded-xl px-3 py-2.5 text-left transition hover:bg-surface disabled:opacity-45"
                          >
                            <p className="truncate text-sm font-medium text-foreground/85">
                              {doc.label}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-foreground/40">
                              {attached ? "Added" : doc.category}
                            </p>
                          </button>
                        );
                      })
                    )}
                  </div>
                ) : null}

                {attachments.length > 0 ? (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {attachments.map((item) => (
                      <li
                        key={item.key}
                        className="inline-flex max-w-full items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs text-foreground/75"
                      >
                        <PaperclipIcon className="h-3 w-3 shrink-0 text-primary" />
                        <span className="truncate">
                          {item.kind === "document" ? item.label : item.filename}
                        </span>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => removeAttachment(item.key)}
                          className="grid h-4 w-4 shrink-0 place-content-center rounded-full text-foreground/40 transition hover:bg-muted hover:text-foreground"
                          aria-label="Remove attachment"
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>

            <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-border/40 px-5 py-3.5 sm:px-7">
              <p className="hidden min-w-0 truncate text-xs text-foreground/40 sm:block">
                From {senderName || "Hiring Team"}
                {companyName ? ` · ${companyName}` : ""}
              </p>
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSubmitting || uploading}
                  onClick={onClose}
                  className="rounded-full px-4 py-2.5 text-sm font-medium text-foreground/55 transition hover:bg-muted hover:text-foreground disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || uploading || !canSend}
                  className={`${btnPrimary} rounded-full px-5 text-sm shadow-[0_14px_32px_-14px_rgba(var(--primary-shadow),0.9)]`}
                >
                  <SendIcon className="h-4 w-4" />
                  {isSubmitting ? "Sending…" : "Send"}
                </button>
              </div>
            </footer>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
