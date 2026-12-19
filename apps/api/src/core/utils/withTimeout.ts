/**
 * Race a promise against a deadline.
 *
 * Used by the health probe so a hung database cannot hold the response open
 * indefinitely (docs/AGENTS.md §8 expects a prompt answer).
 */

export class TimeoutError extends Error {
  public readonly timeoutMs: number;

  constructor(message: string, timeoutMs: number) {
    super(message);
    this.name = "TimeoutError";
    this.timeoutMs = timeoutMs;
    Object.setPrototypeOf(this, TimeoutError.prototype);
  }
}

export async function withTimeout<T>(
  task: Promise<T>,
  timeoutMs: number,
  message = `Operation timed out after ${timeoutMs}ms.`,
): Promise<T> {
  let timer: NodeJS.Timeout | undefined;

  const deadline = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new TimeoutError(message, timeoutMs));
    }, timeoutMs);
    timer.unref?.();
  });

  try {
    return await Promise.race([task, deadline]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}
