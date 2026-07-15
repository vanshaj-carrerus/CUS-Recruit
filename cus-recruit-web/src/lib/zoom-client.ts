/**
 * Browser-only Zoom Meeting SDK helpers.
 * Kept in a separate module so the lobby UI can load without pulling Zoom on first paint.
 */

export type ZoomJoinCredentials = {
  meetingNumber: string;
  password: string;
  signature: string;
  sdkKey: string;
  userName: string;
  leaveUrl: string;
};

export async function joinZoomMeeting(credentials: ZoomJoinCredentials) {
  const { ZoomMtg } = await import("@zoom/meetingsdk");

  ZoomMtg.preLoadWasm();
  ZoomMtg.prepareWebSDK();

  await new Promise<void>((resolve, reject) => {
    ZoomMtg.init({
      leaveUrl: credentials.leaveUrl,
      patchJsMedia: true,
      leaveOnPageUnload: true,
      disableCORP: !window.crossOriginIsolated,
      success: () => resolve(),
      error: (error: unknown) =>
        reject(
          error instanceof Error
            ? error
            : new Error("Zoom SDK failed to initialize."),
        ),
    });
  });

  await new Promise<void>((resolve, reject) => {
    ZoomMtg.join({
      signature: credentials.signature,
      sdkKey: credentials.sdkKey,
      meetingNumber: credentials.meetingNumber,
      passWord: credentials.password,
      userName: credentials.userName,
      success: () => resolve(),
      error: (error: unknown) =>
        reject(
          error instanceof Error
            ? error
            : new Error("Failed to join the Zoom meeting."),
        ),
    });
  });
}
