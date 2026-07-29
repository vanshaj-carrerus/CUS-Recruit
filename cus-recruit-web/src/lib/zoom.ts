import { SignJWT } from "jose";

import { formatZoomLocalStartTime } from "@/lib/interview-schedule";

const ZOOM_TOKEN_URL = "https://zoom.us/oauth/token";
const ZOOM_API_BASE = "https://api.zoom.us/v2";

let cachedAccessToken: { token: string; expiresAt: number } | null = null;

export function getZoomSdkCredentials() {
  // Must come from a Meeting SDK (or General+Meeting SDK) app — NOT Server-to-Server OAuth.
  // S2S Client ID/Secret can create meetings via REST, but cannot sign Meeting SDK JWTs.
  const sdkKey = process.env.ZOOM_SDK_KEY?.trim();
  const sdkSecret = process.env.ZOOM_SDK_SECRET?.trim();

  if (!sdkKey || !sdkSecret) {
    throw new Error(
      "Zoom Meeting SDK is not configured. Create a Meeting SDK app in Zoom Marketplace and set ZOOM_SDK_KEY / ZOOM_SDK_SECRET to that app's Client ID / Client Secret (not your Server-to-Server OAuth credentials).",
    );
  }

  const s2sClientId = process.env.ZOOM_CLIENT_ID?.trim();
  if (s2sClientId && sdkKey === s2sClientId) {
    throw new Error(
      "ZOOM_SDK_KEY matches ZOOM_CLIENT_ID. Meeting SDK signatures require a separate Meeting SDK app — Server-to-Server OAuth credentials produce \"Signature is invalid\".",
    );
  }

  return { sdkKey, sdkSecret };
}

function getZoomRestCredentials() {
  const accountId = process.env.ZOOM_ACCOUNT_ID?.trim();
  const clientId = process.env.ZOOM_CLIENT_ID?.trim();
  const clientSecret = process.env.ZOOM_CLIENT_SECRET?.trim();
  const hostUserId =
    process.env.ZOOM_HOST_USER_ID?.trim() ||
    process.env.ZOOM_HOST_EMAIL?.trim() ||
    "me";

  if (!accountId || !clientId || !clientSecret) {
    throw new Error(
      "Zoom REST API is not configured. Set ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, and ZOOM_CLIENT_SECRET.",
    );
  }

  return { accountId, clientId, clientSecret, hostUserId };
}

export async function getZoomAccessToken(): Promise<string> {
  if (cachedAccessToken && Date.now() < cachedAccessToken.expiresAt) {
    return cachedAccessToken.token;
  }

  const { accountId, clientId, clientSecret } = getZoomRestCredentials();
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const response = await fetch(ZOOM_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "account_credentials",
      account_id: accountId,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Failed to obtain Zoom access token: ${detail}`);
  }

  const payload = (await response.json()) as {
    access_token: string;
    expires_in: number;
  };

  cachedAccessToken = {
    token: payload.access_token,
    // Refresh 60s before expiry
    expiresAt: Date.now() + Math.max(payload.expires_in - 60, 60) * 1000,
  };

  return payload.access_token;
}

export type ZoomMeetingRole = 0 | 1;

/**
 * Meeting SDK JWT signature (server-side only).
 * role 0 = attendee/candidate, role 1 = host/interviewer
 * @see https://developers.zoom.us/docs/meeting-sdk/auth/
 */
export async function generateZoomSdkSignature(
  meetingNumber: string,
  role: ZoomMeetingRole,
): Promise<{ signature: string; sdkKey: string }> {
  const { sdkKey, sdkSecret } = getZoomSdkCredentials();
  const iat = Math.floor(Date.now() / 1000) - 30;
  // Zoom requires exp/tokenExp at least 1800s after iat
  const exp = iat + 60 * 60 * 2;

  const signature = await new SignJWT({
    appKey: sdkKey,
    sdkKey,
    mn: String(meetingNumber),
    role: Number(role),
    tokenExp: exp,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt(iat)
    .setExpirationTime(exp)
    .sign(new TextEncoder().encode(sdkSecret));

  return { signature, sdkKey };
}

export interface CreateZoomMeetingInput {
  topic: string;
  startTime?: string;
  durationMinutes?: number;
  timezone?: string;
  agenda?: string;
}

export interface ZoomMeetingResult {
  id: number;
  meetingNumber: string;
  password: string;
  joinUrl: string;
  startUrl: string;
  topic: string;
  startTime: string | null;
  duration: number;
  timezone: string;
}

export async function createZoomMeeting(
  input: CreateZoomMeetingInput,
): Promise<ZoomMeetingResult> {
  const accessToken = await getZoomAccessToken();
  const { hostUserId } = getZoomRestCredentials();

  const timezone = input.timezone ?? "UTC";
  const duration = input.durationMinutes ?? 60;
  const startDate = input.startTime
    ? new Date(input.startTime)
    : new Date(Date.now() + 5 * 60 * 1000);

  if (Number.isNaN(startDate.getTime())) {
    throw new Error("Invalid startTime for Zoom meeting.");
  }

  const startTime = formatZoomLocalStartTime(startDate, timezone);

  const response = await fetch(
    `${ZOOM_API_BASE}/users/${encodeURIComponent(hostUserId)}/meetings`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        topic: input.topic,
        type: 2,
        start_time: startTime,
        duration,
        timezone,
        agenda: input.agenda ?? "",
        settings: {
          host_video: true,
          participant_video: true,
          join_before_host: false,
          mute_upon_entry: true,
          waiting_room: true,
          // Allow guests without Zoom login / enforced auth profiles
          meeting_authentication: false,
          approval_type: 2,
        },
      }),
    },
  );

  if (!response.ok) {
    const detail = await response.text();
    const hostHint =
      hostUserId === "me"
        ? " Set ZOOM_HOST_EMAIL (or ZOOM_HOST_USER_ID) to a Zoom user email/id — S2S OAuth does not support \"me\"."
        : "";
    throw new Error(`Failed to create Zoom meeting: ${detail}.${hostHint}`);
  }

  const meeting = (await response.json()) as {
    id: number;
    password?: string;
    encrypted_password?: string;
    join_url: string;
    start_url: string;
    topic: string;
    start_time?: string;
    duration: number;
    timezone: string;
  };

  return {
    id: meeting.id,
    meetingNumber: String(meeting.id),
    password: meeting.password ?? meeting.encrypted_password ?? "",
    joinUrl: meeting.join_url,
    startUrl: meeting.start_url,
    topic: meeting.topic,
    startTime: meeting.start_time ?? null,
    duration: meeting.duration,
    timezone: meeting.timezone,
  };
}

export interface UpdateZoomMeetingInput {
  topic?: string;
  startTime?: string;
  durationMinutes?: number;
  timezone?: string;
  agenda?: string;
}

export async function updateZoomMeeting(
  zoomMeetingId: number | string,
  input: UpdateZoomMeetingInput,
): Promise<void> {
  const accessToken = await getZoomAccessToken();

  const body: Record<string, unknown> = {};
  if (input.topic !== undefined) body.topic = input.topic;
  if (input.durationMinutes !== undefined) body.duration = input.durationMinutes;
  if (input.timezone !== undefined) body.timezone = input.timezone;
  if (input.agenda !== undefined) body.agenda = input.agenda;

  if (input.startTime !== undefined) {
    const timezone = input.timezone ?? "UTC";
    const startDate = new Date(input.startTime);
    if (Number.isNaN(startDate.getTime())) {
      throw new Error("Invalid startTime for Zoom meeting.");
    }
    body.start_time = formatZoomLocalStartTime(startDate, timezone);
  }

  const response = await fetch(
    `${ZOOM_API_BASE}/meetings/${encodeURIComponent(String(zoomMeetingId))}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );

  if (!response.ok) {
    const detail = await response.text();
    const scopeHint = detail.includes("scopes")
      ? " Add the \"meeting:update:meeting\" (or \"meeting:update\") scope to your Server-to-Server OAuth app in the Zoom Marketplace, reactivate it, then retry — cached access tokens won't pick up new scopes until they're reissued."
      : "";
    throw new Error(`Failed to update Zoom meeting: ${detail}.${scopeHint}`);
  }
}
