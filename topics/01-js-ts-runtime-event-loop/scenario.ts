import { API_BASE_URL, type GridResponse } from "@senior-fe/contracts";

export type Filter = "blocked" | "active";
export type View =
  | { kind: "idle" }
  | { kind: "loading" | "waiting"; filter: Filter }
  | { kind: "result"; filter: Filter; grid: GridResponse }
  | { kind: "error"; message: string };

export function describe(view: View): string {
  switch (view.kind) {
    case "idle": return "Choose a filter";
    case "loading": return "Loading " + view.filter;
    case "waiting": return "Retry scheduled for " + view.filter;
    case "result": return view.filter + " · " + view.grid.total + " orders";
    case "error": return view.message;
    default: {
      const unreachable: never = view;
      return unreachable;
    }
  }
}

export const backoff = 1500;
export function url(filter: Filter, attempt: number): string {
  const chaos = filter === "blocked" && attempt === 1 ? "&failStatus=503" : "";
  const delay = filter === "blocked" && attempt === 2 ? 450 : 40;
  return API_BASE_URL + "/grid?status=" + filter + "&delayMs=" + delay + chaos;
}

export { probe } from "./probe";
