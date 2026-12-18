import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import LabPage from "./reference/LabPage";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const click = (id: string) => fireEvent.click(screen.getByTestId(id));

it("keeps B after A enters backoff and never sends the retry", async () => {
  const fetcher = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json({
      items: [], total: 0, page: 1, pageSize: 10, requestId: "b", servedAt: "now",
    }));
  vi.stubGlobal("fetch", fetcher);
  render(<LabPage />);
  click("blocked");
  await screen.findByText("Retry scheduled for blocked");
  click("active");
  expect(fetcher.mock.calls[0][1].signal.aborted).toBe(true);
  await screen.findByText("active · 0 orders");
  expect(screen.getByTestId("pending").textContent).toBe("0");
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it("aborts in-flight fetch on unmount", () => {
  const fetcher = vi.fn((_url: string, init: RequestInit) =>
    new Promise<Response>((_, reject) =>
      init.signal?.addEventListener("abort", () => reject(init.signal?.reason))));
  vi.stubGlobal("fetch", fetcher);
  const { unmount } = render(<LabPage />);
  click("active");
  unmount();
  expect(fetcher.mock.calls[0][1].signal?.aborted).toBe(true);
});

it("rejects invalid success data without retry", async () => {
  const fetcher = vi.fn().mockResolvedValue(Response.json({ total: "0" }));
  vi.stubGlobal("fetch", fetcher);
  render(<LabPage />);
  click("active");
  await screen.findByText("Cannot load orders");
  expect(fetcher).toHaveBeenCalledTimes(1);
});
