/** A put can succeed before IndexedDB aborts the save at commit. Both outcomes must settle the save. */
import { expect, test, vi } from "vitest";
import { saveLog } from "../src/session/storage.ts";

type Handler = (() => void) | null;

/** Let the event's promise handlers finish without waiting on a possibly stranded save. */
function nextTask(): Promise<void> {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => {
      port1.close();
      port2.close();
      resolve();
    };
    port2.postMessage(null);
  });
}

test.each([false, true])("A save waits for the transaction and reports its outcome (committed %s)", async (committed) => {
  const request = { result: "game", onsuccess: null as Handler };
  const put = vi.fn(() => request);
  const transaction = {
    objectStore: () => ({ put }),
    oncomplete: null as Handler, onerror: null as Handler, onabort: null as Handler,
    error: null as DOMException | null,
  };
  const opened = { result: { transaction: () => transaction }, onsuccess: null as Handler };
  vi.stubGlobal("indexedDB", { open: () => opened });
  try {
    let saved: boolean | undefined;
    void saveLog("game", "Test game", "{}").then((ok) => { saved = ok; });
    opened.onsuccess?.();
    await nextTask();
    expect(put).toHaveBeenCalledTimes(1);
    request.onsuccess?.();
    await nextTask();
    expect(saved).toBeUndefined();

    if (committed) transaction.oncomplete?.();
    else {
      transaction.error = new DOMException("Storage full", "QuotaExceededError");
      transaction.onabort?.();
    }
    await nextTask();
    expect(saved).toBe(committed);
  } finally {
    vi.unstubAllGlobals();
  }
});
