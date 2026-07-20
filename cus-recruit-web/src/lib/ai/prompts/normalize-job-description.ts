import type { JobDescriptionAiResult } from "./job-description";

function asCleanString(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim();
}

function joinLines(parts: string[]): string {
  return parts.map((part) => part.trim()).filter(Boolean).join("\n\n");
}

/** Flatten nested / alternate AI shapes into a single plain-text description. */
function coerceDescription(value: unknown): string {
  if (typeof value === "string") return value.trim();

  if (Array.isArray(value)) {
    return joinLines(value.map((item) => coerceDescription(item)).filter(Boolean));
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const preferredKeys = [
      "description",
      "jobDescription",
      "job_description",
      "about",
      "aboutTheRole",
      "about_the_role",
      "responsibilities",
      "requirements",
      "niceToHave",
      "nice_to_have",
      "whatWeOffer",
      "what_we_offer",
      "text",
      "content",
      "body",
    ];

    const labeled: string[] = [];
    for (const key of preferredKeys) {
      if (!(key in record)) continue;
      const chunk = coerceDescription(record[key]);
      if (!chunk) continue;
      if (key === "description" || key === "text" || key === "content" || key === "body") {
        labeled.push(chunk);
      } else {
        const label = key
          .replace(/_/g, " ")
          .replace(/([a-z])([A-Z])/g, "$1 $2")
          .replace(/\b\w/g, (c) => c.toUpperCase());
        labeled.push(`${label}\n${chunk}`);
      }
    }

    if (labeled.length) return joinLines(labeled);

    return joinLines(
      Object.entries(record).map(([key, nested]) => {
        const chunk = coerceDescription(nested);
        if (!chunk) return "";
        const label = key
          .replace(/_/g, " ")
          .replace(/([a-z])([A-Z])/g, "$1 $2")
          .replace(/\b\w/g, (c) => c.toUpperCase());
        return `${label}\n${chunk}`;
      }),
    );
  }

  return "";
}

function coerceTags(value: unknown): string[] | undefined {
  const source = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/[,|\n]/)
      : null;

  if (!source) return undefined;

  const tags = source
    .flatMap((item) => {
      if (typeof item === "string") return [item];
      if (item && typeof item === "object" && "name" in item) {
        return [asCleanString((item as { name?: unknown }).name)];
      }
      return [asCleanString(item)];
    })
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 12);

  return tags.length ? tags : undefined;
}

/**
 * Normalize model JSON into the shape our API returns.
 * Models sometimes nest sections or rename fields.
 */
export function normalizeJobDescriptionResult(
  raw: unknown,
): JobDescriptionAiResult {
  let payload = raw;

  // Unwrap common envelopes: { data: {...} } / { result: {...} }
  if (payload && typeof payload === "object") {
    const envelope = payload as Record<string, unknown>;
    if (
      envelope.data &&
      typeof envelope.data === "object" &&
      !Array.isArray(envelope.data)
    ) {
      payload = envelope.data;
    } else if (
      envelope.result &&
      typeof envelope.result === "object" &&
      !Array.isArray(envelope.result)
    ) {
      payload = envelope.result;
    }
  }

  // Double-encoded JSON string
  if (typeof payload === "string") {
    const asString = payload;
    try {
      payload = JSON.parse(asString) as unknown;
    } catch {
      return { description: asString.trim() };
    }
  }

  const record =
    payload && typeof payload === "object"
      ? (payload as Record<string, unknown>)
      : {};

  const description = coerceDescription(
    record.description ??
      record.jobDescription ??
      record.job_description ??
      record.text ??
      record.content ??
      record.body,
  );

  const requirementTags = coerceTags(
    record.requirementTags ??
      record.requirement_tags ??
      record.tags ??
      record.skills,
  );

  // If description stayed empty but the root object had other section keys,
  // try coercing the whole payload minus tags.
  const fallbackDescription =
    description ||
    coerceDescription(
      Object.fromEntries(
        Object.entries(record).filter(
          ([key]) =>
            ![
              "requirementTags",
              "requirement_tags",
              "tags",
              "skills",
            ].includes(key),
        ),
      ),
    );

  return {
    description: fallbackDescription,
    ...(requirementTags ? { requirementTags } : {}),
  };
}
