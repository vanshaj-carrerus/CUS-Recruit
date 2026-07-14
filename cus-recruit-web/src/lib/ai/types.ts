export type AiJsonResult<T> = {
  data: T;
};

export type AiTextResult = {
  text: string;
};

export class AiBusyError extends Error {
  constructor(message = "AI is busy. Please try again shortly.") {
    super(message);
    this.name = "AiBusyError";
  }
}
