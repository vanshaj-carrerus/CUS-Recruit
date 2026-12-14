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

function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}

function DocIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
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
  const isImage = (item: DraftAttachment) =>
    item.kind === "upload" && (item.contentType.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(item.filename));
  const imageUploads = attachments.filter(
    (item): item is Extract<DraftAttachment, { kind: "upload" }> => isImage(item),
  );
  const pillAttachments = attachments.filter((item) => !isImage(item));

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label="Close dialog"
        disabled={isSubmitting || uploading}
        onClick={onClose}
        className="absolute inset-0 bg-[#1F1F1F]/85 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="send-candidate-email-title"
        className="animate-scale-in relative z-10 flex h-[min(720px,92vh)] w-full max-w-[940px] overflow-hidden rounded-[20px] bg-white shadow-[0_40px_120px_-28px_rgba(0,0,0,0.6)]"
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="grid min-h-0 min-w-0 flex-1 lg:grid-cols-[218px_minmax(0,1fr)]"
        >
          {/* Template library */}
          <aside className="flex min-h-0 flex-col border-b border-[#EEEFF3] bg-white lg:border-r lg:border-b-0">
            <div className="shrink-0 px-5 pt-5 pb-3">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#9CA3AF]">
                Library
              </p>
              <h2 className="mt-0.5 text-[18px] font-bold tracking-[-0.01em] text-[#111827]">
                Templates
              </h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {categories.map((category) => {
                  const active = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setActiveCategory(category)}
                      className={`rounded-full px-2.5 py-[3px] text-[10.5px] font-medium transition ${
                        active
                          ? "bg-[#9365FF] text-white"
                          : "bg-[#F1F1F5] text-[#374151] hover:bg-[#E8E8EE]"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
              {loadingTemplates ? (
                <div className="space-y-2 px-1 py-2">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-11 animate-pulse rounded-xl bg-[#F3F4F6]" />
                  ))}
                </div>
              ) : filteredTemplates.length === 0 ? (
                <p className="px-2 py-6 text-xs leading-relaxed text-[#9CA3AF]">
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
                      className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition ${
                        active ? "bg-[#F3F0FE]" : "hover:bg-[#F7F7FA]"
                      }`}
                    >
                      <span
                        className={`grid h-7 w-7 shrink-0 place-content-center rounded-full ${
                          active ? "bg-[#E6DEFF] text-[#9365FF]" : "border border-[#ECEDF2] bg-white text-[#6B7280]"
                        }`}
                      >
                        <MailIcon className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[11.5px] font-semibold text-[#111827]">
                          {template.label}
                        </span>
                        <span
                          className={`mt-0.5 block text-[9.5px] ${active ? "text-[#9365FF]" : "text-[#9CA3AF]"}`}
                        >
                          {template.category}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Compose pane */}
          <div className="flex min-h-0 min-w-0 flex-col bg-white">
            <header className="flex shrink-0 items-start justify-between gap-4 px-5 pt-5 sm:px-5">
              <div className="min-w-0">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#9365FF]">
                  Outreach
                </p>
                <h2
                  id="send-candidate-email-title"
                  className="mt-0.5 truncate text-[18px] font-bold tracking-[-0.01em] text-[#111827]"
                >
                  New message
                </h2>
              </div>
              <button
                type="button"
                disabled={isSubmitting || uploading}
                onClick={onClose}
                className="grid h-8 w-8 shrink-0 place-content-center rounded-full text-[#9CA3AF] transition hover:bg-[#F3F4F6] hover:text-[#111827] disabled:opacity-60"
                aria-label="Close"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-5">
              {displayError ? (
                <div className="mt-4 rounded-xl bg-[#FFF2F2] px-4 py-2.5 text-[12.5px] text-[#D93636]">
                  {displayError}
                </div>
              ) : null}

              {/* Recipient strip */}
              <div className="flex flex-wrap items-center gap-3 py-4">
                <div className="grid h-9 w-9 shrink-0 place-content-center rounded-full bg-[#EEEAFD] text-[12px] font-semibold text-[#9365FF]">
                  {getInitials(candidateName)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-[#111827]">{candidateName}</p>
                  <p className="truncate text-[10.5px] text-[#9CA3AF]">
                    {jobTitle}
                    {companyName ? ` · ${companyName}` : ""}
                  </p>
                </div>
                {selectedTemplate ? (
                  <span className="rounded-full bg-[#EEEAFD] px-3 py-1 text-[10.5px] font-medium text-[#9365FF]">
                    {selectedTemplate.label}
                  </span>
                ) : null}
              </div>

              {/* Fields */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <label htmlFor="candidate-email-to" className="w-[34px] shrink-0 text-[11px] text-[#6B7280]">
                    To
                  </label>
                  <input
                    id="candidate-email-to"
                    type="email"
                    className="h-[30px] min-w-0 flex-1 rounded-lg bg-[#F7F7FA] px-3 text-[11.5px] text-[#111827] outline-none transition focus:ring-2 focus:ring-[#9365FF]/20"
                    value={to}
                    disabled={isSubmitting}
                    onChange={(e) => setTo(e.target.value)}
                    required
                  />
                </div>
                <div className="flex items-center gap-3">
                  <label htmlFor="candidate-email-subject" className="w-[34px] shrink-0 text-[11px] text-[#6B7280]">
                    Subject
                  </label>
                  <input
                    id="candidate-email-subject"
                    className="h-[30px] min-w-0 flex-1 rounded-lg bg-[#F7F7FA] px-3 text-[11.5px] text-[#111827] outline-none transition placeholder:text-[#9CA3AF] focus:ring-2 focus:ring-[#9365FF]/20"
                    value={subject}
                    disabled={isSubmitting}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Email subject"
                    required
                  />
                </div>
              </div>

              {/* Body + attachments */}
              <div className="mt-4 mb-4 rounded-xl border border-[#ECEDF2] px-4 pt-3.5 pb-3.5">
                <textarea
                  id="candidate-email-body"
                  className="min-h-[170px] w-full resize-none bg-transparent text-[12px] leading-[1.75] text-[#1F2937] outline-none placeholder:text-[#9CA3AF]"
                  value={body}
                  disabled={isSubmitting}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your message…"
                  required
                />

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting || uploading || attachments.length >= MAX_ATTACHMENTS}
                    onClick={() => fileInputRef.current?.click()}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10.5px] font-medium transition disabled:opacity-50 ${
                      imageUploads.length > 0 || uploading
                        ? "border-[#F3F0FE] bg-[#F3F0FE] text-[#9365FF]"
                        : "border-[#ECEDF2] bg-white text-[#374151] hover:bg-[#F7F7FA]"
                    }`}
                  >
                    <PaperclipIcon className="h-3 w-3" />
                    {uploading ? "Uploading…" : "Attach file"}
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting || uploading || attachments.length >= MAX_ATTACHMENTS}
                    onClick={() => setDocsOpen((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10.5px] font-medium transition disabled:opacity-50 ${
                      docsOpen
                        ? "border-[#F3F0FE] bg-[#F3F0FE] text-[#9365FF]"
                        : "border-[#ECEDF2] bg-white text-[#374151] hover:bg-[#F7F7FA]"
                    }`}
                  >
                    <DocIcon className="h-3 w-3" />
                    Document templates
                  </button>
                  {pillAttachments.map((item) => (
                    <span
                      key={item.key}
                      className="group inline-flex max-w-[220px] items-center gap-1.5 rounded-full border border-[#ECEDF2] bg-white py-1.5 pl-3 pr-2 text-[10.5px] font-medium text-[#374151]"
                    >
                      <PaperclipIcon className="h-3 w-3 shrink-0" />
                      <span className="truncate">{item.kind === "document" ? item.label : item.filename}</span>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => removeAttachment(item.key)}
                        className="grid h-3.5 w-3.5 shrink-0 place-content-center rounded-full text-[11px] leading-none text-[#9CA3AF] transition hover:bg-[#F3F4F6] hover:text-[#111827]"
                        aria-label={`Remove ${item.kind === "document" ? item.label : item.filename}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt,.csv,.png,.jpg,.jpeg,.webp,.xls,.xlsx"
                  onChange={(e) => void handleUploadFiles(e.target.files)}
                />
              </div>

              {/* Document template picker */}
              {docsOpen ? (
                <div className="mb-4 grid max-h-[210px] w-full max-w-[316px] grid-cols-2 gap-x-1 overflow-y-auto rounded-xl border border-[#ECEDF2] bg-white p-0.5">
                  {enabledDocumentTemplates.length === 0 ? (
                    <p className="col-span-full px-2.5 py-3 text-[11px] text-[#9CA3AF]">
                      No document templates enabled.
                    </p>
                  ) : (
                    enabledDocumentTemplates.map((doc) => {
                      const attached = attachments.some(
                        (item) => item.kind === "document" && item.documentTemplateId === doc.id,
                      );
                      return (
                        <button
                          key={doc.id}
                          type="button"
                          disabled={attached || isSubmitting}
                          onClick={() => attachDocument(doc)}
                          className={`relative rounded-lg px-2.5 py-2 text-left transition after:absolute after:inset-x-2.5 after:bottom-0 after:h-px after:bg-[#F1F1F5] last:after:hidden [&:nth-last-child(2):nth-child(odd)]:after:hidden ${
                            attached ? "bg-[#F3F0FE]" : "hover:bg-[#F3F0FE]"
                          }`}
                        >
                          <p className="truncate text-[11px] font-medium text-[#111827]">{doc.label}</p>
                          <p className={`mt-0.5 truncate text-[9.5px] ${attached ? "text-[#9365FF]" : "text-[#9CA3AF]"}`}>
                            {attached ? "Added" : doc.category}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              ) : null}

              {/* Uploaded image previews */}
              {imageUploads.length > 0 ? (
                <ul className="mb-4 flex flex-wrap gap-3">
                  {imageUploads.map((item) => (
                    <li key={item.key} className="relative h-[54px] w-[100px] overflow-hidden rounded-md bg-[#F3F4F6]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.url} alt={item.filename} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => removeAttachment(item.key)}
                        className="absolute right-1 top-1 grid h-3.5 w-3.5 place-content-center rounded-full bg-[#1F2937]/80 text-[9px] leading-none text-white transition hover:bg-[#111827]"
                        aria-label={`Remove ${item.filename}`}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <footer className="mx-5 flex shrink-0 items-center justify-between gap-3 border-t border-[#EEEFF3] py-3.5">
              <p className="hidden min-w-0 truncate text-[10.5px] text-[#9CA3AF] sm:block">
                From {senderName || "Hiring Team"}
                {companyName ? ` · ${companyName}` : ""}
              </p>
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSubmitting || uploading}
                  onClick={onClose}
                  className="rounded-lg px-3.5 py-2 text-[12px] font-medium text-[#374151] transition hover:bg-[#F3F4F6] disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || uploading || !canSend}
                  className="inline-flex h-[32px] items-center gap-2 rounded-lg bg-[#9365FF] px-4 text-[12px] font-medium text-white transition hover:bg-[#7f4dff] disabled:opacity-60"
                >
                  <SendIcon className="h-3.5 w-3.5" />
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
