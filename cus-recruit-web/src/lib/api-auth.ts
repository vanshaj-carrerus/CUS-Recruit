const DEACTIVATED_MESSAGE = "This company has been deactivated.";

export function isDeactivatedApiMessage(message: string | undefined) {
  return message === DEACTIVATED_MESSAGE;
}

export function redirectIfDeactivated(
  response: Response,
  payload: { message?: string; error?: string },
  replace: (href: string) => void,
) {
  const message = payload.message ?? payload.error;

  if (response.status === 403 && isDeactivatedApiMessage(message)) {
    replace("/login?deactivated=1");
    return true;
  }

  return false;
}
