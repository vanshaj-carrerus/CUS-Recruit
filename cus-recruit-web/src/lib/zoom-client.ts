/**
 * Browser-only Zoom Meeting SDK helpers.
 *
 * The npm package `@zoom/meetingsdk` peers on React 18 and crashes under React 19
 * (`ReactCurrentOwner` undefined) when bundled with Next.js. Client View is loaded
 * from Zoom's CDN in an isolated page instead (`/zoom-meeting.html`).
 */

export type ZoomJoinCredentials = {
  meetingNumber: string;
  password: string;
  signature: string;
  sdkKey: string;
  userName: string;
  leaveUrl: string;
  token?: string;
};

const STORAGE_KEY = "cus-recruit-zoom-join";

/**
 * Hands credentials to the CDN-based Zoom page and navigates there.
 * Keeps React 19 and Zoom's bundled React 18 in separate documents.
 */
export async function joinZoomMeeting(credentials: ZoomJoinCredentials) {
  sessionStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      meetingNumber: credentials.meetingNumber,
      password: credentials.password,
      signature: credentials.signature,
      sdkKey: credentials.sdkKey,
      userName: credentials.userName,
      leaveUrl: credentials.leaveUrl,
      token: credentials.token,
    }),
  );

  window.location.assign("/zoom-meeting.html");
}
