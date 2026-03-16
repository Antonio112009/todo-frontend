"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLoggedFetch } from "@/hooks/useLoggedFetch";

type TestStatus = "idle" | "running" | "pass" | "fail";

interface TestResult {
  name: string;
  status: TestStatus;
  detail: string;
  request: { method: string; url: string; body?: string } | null;
  response: { status: number | null; statusText: string; body: string } | null;
}

const RANDOM_TITLES = [
  "Buy groceries 🛒", "Walk the dog 🐕", "Read a book 📖",
  "Clean the house 🏠", "Call the dentist 🦷", "Fix the bike 🚲",
  "Write a report 📝", "Cook dinner 🍳", "Water the plants 🌱",
  "Learn TypeScript 💻", "Go for a run 🏃", "Send the email ✉️",
];

const RANDOM_NAMES = [
  "Polina", "Anton", "Maria", "Ivan", "Elena", "Dmitry", "Anna", "Sergei",
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const TEST_NAMES = [
  "GET /todos — Test connection to backend server",
  "POST /todos — Create 3 test todos for pagination tests",
  "GET /todos?page=1&limit=2 — Test pagination (page 1, limit 2)",
  "GET /todos?page=2&limit=2 — Test pagination (page 2)",
  "GET /todos?sortBy=title&order=asc — Test sorting by title ascending",
  "GET /todos?sortBy=title&order=desc — Test sorting by title descending",
  "GET /todos?completed=false — Test filtering by completion status",
  "GET /todos?search=... — Test search filter by title",
  "PATCH /todos/:id/assign — Assign a person to a todo",
  "GET /todos — Verify assignee is persisted",
  "PATCH /todos/:id/assign — Unassign (set fullname to null)",
  "DELETE /todos — Cleanup: delete all test todos",
];

function makeInitial(): TestResult[] {
  return TEST_NAMES.map((name) => ({
    name,
    status: "idle" as TestStatus,
    detail: "",
    request: null,
    response: null,
  }));
}

export default function ApiTester2() {
  const [baseUrl, setBaseUrl] = useState(
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
  );
  const [tests, setTests] = useState<TestResult[]>(makeInitial());
  const [runningIndex, setRunningIndex] = useState<number | null>(null);
  const [runningAll, setRunningAll] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const loggedFetch = useLoggedFetch("test");

  const createdIdsRef = useRef<number[]>([]);
  const titlesRef = useRef<string[]>([]);
  const assignNameRef = useRef("");

  function update(index: number, patch: Partial<TestResult>) {
    setTests((prev) =>
      prev.map((t, i) => (i === index ? { ...t, ...patch } : t))
    );
  }

  function resetAll() {
    setTests(makeInitial());
    createdIdsRef.current = [];
    titlesRef.current = [];
    setExpandedIndex(null);
  }

  function toggleExpand(i: number) {
    setExpandedIndex((prev) => (prev === i ? null : i));
  }

  function httpError(res: Response): string {
    return `${res.status} ${res.statusText}`;
  }

  // ── Step 0: Connection test ─────────────────────────────────
  async function runStep0(): Promise<boolean> {
    const url = `${baseUrl}/todos`;
    update(0, { status: "running", detail: "", request: { method: "GET", url }, response: null });
    try {
      const res = await loggedFetch(url);
      const text = await res.text();
      update(0, { response: { status: res.status, statusText: res.statusText, body: text } });
      if (!res.ok) throw new Error(httpError(res));
      update(0, { status: "pass", detail: `Connected — server responded with ${res.status}` });
      return true;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      const detail = msg.includes("fetch") || msg.includes("Failed") || msg.includes("NetworkError")
        ? `Cannot reach server at ${baseUrl} — is it running?`
        : msg;
      update(0, { status: "fail", detail });
      return false;
    }
  }

  // ── Step 1: Create 3 todos ──────────────────────────────────
  async function runStep1(): Promise<boolean> {
    const titles = [pickRandom(RANDOM_TITLES), pickRandom(RANDOM_TITLES), pickRandom(RANDOM_TITLES)];
    // Sort to have predictable order for later assertions
    titles.sort();
    titlesRef.current = titles;
    createdIdsRef.current = [];

    const url = `${baseUrl}/todos`;
    const allBodies = titles.map((t) => JSON.stringify({ title: t }));
    update(1, { status: "running", detail: "", request: { method: "POST", url, body: `[${allBodies.join(", ")}]` }, response: null });

    try {
      for (const title of titles) {
        const res = await loggedFetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title }),
        });
        const text = await res.text();
        if (!res.ok) {
          update(1, { status: "fail", detail: httpError(res), response: { status: res.status, statusText: res.statusText, body: text } });
          return false;
        }
        const data = JSON.parse(text);
        createdIdsRef.current.push(data.id);
      }
      update(1, {
        status: "pass",
        detail: `Created 3 todos: ids [${createdIdsRef.current.join(", ")}]`,
        response: { status: 201, statusText: "Created", body: JSON.stringify(createdIdsRef.current) },
      });
      return true;
    } catch (e: unknown) {
      update(1, { status: "fail", detail: e instanceof Error ? e.message : String(e) });
      return false;
    }
  }

  // ── Step 2: Pagination page 1 ──────────────────────────────
  async function runStep2(): Promise<boolean> {
    const url = `${baseUrl}/todos?page=1&limit=2`;
    update(2, { status: "running", detail: "", request: { method: "GET", url }, response: null });
    try {
      const res = await loggedFetch(url);
      const text = await res.text();
      update(2, { response: { status: res.status, statusText: res.statusText, body: text } });
      if (!res.ok) throw new Error(httpError(res));
      const data = JSON.parse(text);
      if (!data.data || !data.pagination) throw new Error("Response missing 'data' or 'pagination' fields — expected paginated envelope");
      if (!Array.isArray(data.data)) throw new Error("Expected data to be an array");
      if (data.data.length > 2) throw new Error(`Expected at most 2 items, got ${data.data.length}`);
      if (data.pagination.page !== 1) throw new Error(`Expected page=1, got ${data.pagination.page}`);
      if (data.pagination.limit !== 2) throw new Error(`Expected limit=2, got ${data.pagination.limit}`);
      update(2, { status: "pass", detail: `Page 1: ${data.data.length} items, total=${data.pagination.total}` });
      return true;
    } catch (e: unknown) {
      update(2, { status: "fail", detail: e instanceof Error ? e.message : String(e) });
      return false;
    }
  }

  // ── Step 3: Pagination page 2 ──────────────────────────────
  async function runStep3(): Promise<boolean> {
    const url = `${baseUrl}/todos?page=2&limit=2`;
    update(3, { status: "running", detail: "", request: { method: "GET", url }, response: null });
    try {
      const res = await loggedFetch(url);
      const text = await res.text();
      update(3, { response: { status: res.status, statusText: res.statusText, body: text } });
      if (!res.ok) throw new Error(httpError(res));
      const data = JSON.parse(text);
      if (!data.data || !data.pagination) throw new Error("Response missing paginated envelope");
      if (data.pagination.page !== 2) throw new Error(`Expected page=2, got ${data.pagination.page}`);
      update(3, { status: "pass", detail: `Page 2: ${data.data.length} items, totalPages=${data.pagination.totalPages}` });
      return true;
    } catch (e: unknown) {
      update(3, { status: "fail", detail: e instanceof Error ? e.message : String(e) });
      return false;
    }
  }

  // ── Step 4: Sort by title asc ──────────────────────────────
  async function runStep4(): Promise<boolean> {
    const url = `${baseUrl}/todos?sortBy=title&order=asc`;
    update(4, { status: "running", detail: "", request: { method: "GET", url }, response: null });
    try {
      const res = await loggedFetch(url);
      const text = await res.text();
      update(4, { response: { status: res.status, statusText: res.statusText, body: text } });
      if (!res.ok) throw new Error(httpError(res));
      const parsed = JSON.parse(text);
      const items = Array.isArray(parsed) ? parsed : parsed.data;
      if (!Array.isArray(items)) throw new Error("Expected array of todos");
      // Verify ascending order
      for (let i = 1; i < items.length; i++) {
        if (items[i].title.localeCompare(items[i - 1].title) < 0) {
          throw new Error(`Items not in ascending order: "${items[i - 1].title}" > "${items[i].title}"`);
        }
      }
      update(4, { status: "pass", detail: `${items.length} items returned in ascending title order` });
      return true;
    } catch (e: unknown) {
      update(4, { status: "fail", detail: e instanceof Error ? e.message : String(e) });
      return false;
    }
  }

  // ── Step 5: Sort by title desc ─────────────────────────────
  async function runStep5(): Promise<boolean> {
    const url = `${baseUrl}/todos?sortBy=title&order=desc`;
    update(5, { status: "running", detail: "", request: { method: "GET", url }, response: null });
    try {
      const res = await loggedFetch(url);
      const text = await res.text();
      update(5, { response: { status: res.status, statusText: res.statusText, body: text } });
      if (!res.ok) throw new Error(httpError(res));
      const parsed = JSON.parse(text);
      const items = Array.isArray(parsed) ? parsed : parsed.data;
      if (!Array.isArray(items)) throw new Error("Expected array of todos");
      for (let i = 1; i < items.length; i++) {
        if (items[i].title.localeCompare(items[i - 1].title) > 0) {
          throw new Error(`Items not in descending order: "${items[i - 1].title}" < "${items[i].title}"`);
        }
      }
      update(5, { status: "pass", detail: `${items.length} items returned in descending title order` });
      return true;
    } catch (e: unknown) {
      update(5, { status: "fail", detail: e instanceof Error ? e.message : String(e) });
      return false;
    }
  }

  // ── Step 6: Filter by completed=false ──────────────────────
  async function runStep6(): Promise<boolean> {
    const url = `${baseUrl}/todos?completed=false`;
    update(6, { status: "running", detail: "", request: { method: "GET", url }, response: null });
    try {
      const res = await loggedFetch(url);
      const text = await res.text();
      update(6, { response: { status: res.status, statusText: res.statusText, body: text } });
      if (!res.ok) throw new Error(httpError(res));
      const parsed = JSON.parse(text);
      const items = Array.isArray(parsed) ? parsed : parsed.data;
      if (!Array.isArray(items)) throw new Error("Expected array of todos");
      const completedItem = items.find((t: { completed: boolean }) => t.completed === true);
      if (completedItem) throw new Error(`Found completed todo in results: "${completedItem.title}"`);
      update(6, { status: "pass", detail: `${items.length} active (not completed) todos returned` });
      return true;
    } catch (e: unknown) {
      update(6, { status: "fail", detail: e instanceof Error ? e.message : String(e) });
      return false;
    }
  }

  // ── Step 7: Search filter ──────────────────────────────────
  async function runStep7(): Promise<boolean> {
    if (titlesRef.current.length === 0) {
      update(7, { status: "fail", detail: "No test todos — run creation step first", request: null, response: null });
      return false;
    }
    // Search for a substring of the first created title
    const searchTitle = titlesRef.current[0];
    const searchTerm = searchTitle.split(" ")[0]; // first word
    const url = `${baseUrl}/todos?search=${encodeURIComponent(searchTerm)}`;
    update(7, { status: "running", detail: "", request: { method: "GET", url }, response: null });
    try {
      const res = await loggedFetch(url);
      const text = await res.text();
      update(7, { response: { status: res.status, statusText: res.statusText, body: text } });
      if (!res.ok) throw new Error(httpError(res));
      const parsed = JSON.parse(text);
      const items = Array.isArray(parsed) ? parsed : parsed.data;
      if (!Array.isArray(items)) throw new Error("Expected array of todos");
      if (items.length === 0) throw new Error(`No results for search "${searchTerm}"`);
      const allMatch = items.every((t: { title: string }) =>
        t.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (!allMatch) throw new Error(`Some results don't contain "${searchTerm}"`);
      update(7, { status: "pass", detail: `Found ${items.length} todos matching "${searchTerm}"` });
      return true;
    } catch (e: unknown) {
      update(7, { status: "fail", detail: e instanceof Error ? e.message : String(e) });
      return false;
    }
  }

  // ── Step 8: Assign a person ────────────────────────────────
  async function runStep8(): Promise<boolean> {
    if (createdIdsRef.current.length === 0) {
      update(8, { status: "fail", detail: "No test todos — run creation step first", request: null, response: null });
      return false;
    }
    const id = createdIdsRef.current[0];
    const name = pickRandom(RANDOM_NAMES);
    assignNameRef.current = name;
    const url = `${baseUrl}/todos/${id}/assign`;
    const reqBody = JSON.stringify({ fullname: name });
    update(8, { status: "running", detail: "", request: { method: "PATCH", url, body: reqBody }, response: null });
    try {
      const res = await loggedFetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: reqBody,
      });
      const text = await res.text();
      update(8, { response: { status: res.status, statusText: res.statusText, body: text } });
      if (!res.ok) throw new Error(httpError(res));
      const data = JSON.parse(text);
      if (data.assignee !== name)
        throw new Error(`Expected assignee "${name}", got "${data.assignee}"`);
      update(8, { status: "pass", detail: `Assigned "${name}" to todo #${id}` });
      return true;
    } catch (e: unknown) {
      update(8, { status: "fail", detail: e instanceof Error ? e.message : String(e) });
      return false;
    }
  }

  // ── Step 9: Verify assignee persisted ──────────────────────
  async function runStep9(): Promise<boolean> {
    if (createdIdsRef.current.length === 0) {
      update(9, { status: "fail", detail: "No test todos", request: null, response: null });
      return false;
    }
    const id = createdIdsRef.current[0];
    const url = `${baseUrl}/todos`;
    update(9, { status: "running", detail: "", request: { method: "GET", url }, response: null });
    try {
      const res = await loggedFetch(url);
      const text = await res.text();
      update(9, { response: { status: res.status, statusText: res.statusText, body: text } });
      if (!res.ok) throw new Error(httpError(res));
      const parsed = JSON.parse(text);
      const items = Array.isArray(parsed) ? parsed : parsed.data;
      const found = items.find((t: { id: number }) => t.id === id);
      if (!found) throw new Error(`Todo #${id} not found`);
      if (found.assignee !== assignNameRef.current)
        throw new Error(`Expected assignee "${assignNameRef.current}", got "${found.assignee}"`);
      update(9, { status: "pass", detail: `Confirmed: todo #${id} assigned to "${assignNameRef.current}"` });
      return true;
    } catch (e: unknown) {
      update(9, { status: "fail", detail: e instanceof Error ? e.message : String(e) });
      return false;
    }
  }

  // ── Step 10: Unassign ──────────────────────────────────────
  async function runStep10(): Promise<boolean> {
    if (createdIdsRef.current.length === 0) {
      update(10, { status: "fail", detail: "No test todos", request: null, response: null });
      return false;
    }
    const id = createdIdsRef.current[0];
    const url = `${baseUrl}/todos/${id}/assign`;
    const reqBody = JSON.stringify({ fullname: null });
    update(10, { status: "running", detail: "", request: { method: "PATCH", url, body: reqBody }, response: null });
    try {
      const res = await loggedFetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: reqBody,
      });
      const text = await res.text();
      update(10, { response: { status: res.status, statusText: res.statusText, body: text } });
      if (!res.ok) throw new Error(httpError(res));
      const data = JSON.parse(text);
      if (data.assignee !== null && data.assignee !== undefined)
        throw new Error(`Expected assignee=null, got "${data.assignee}"`);
      update(10, { status: "pass", detail: `Unassigned todo #${id} — assignee is now null` });
      return true;
    } catch (e: unknown) {
      update(10, { status: "fail", detail: e instanceof Error ? e.message : String(e) });
      return false;
    }
  }

  // ── Step 11: Cleanup ───────────────────────────────────────
  async function runStep11(): Promise<boolean> {
    if (createdIdsRef.current.length === 0) {
      update(11, { status: "pass", detail: "No test todos to clean up", request: null, response: null });
      return true;
    }
    update(11, { status: "running", detail: "", request: { method: "DELETE", url: `${baseUrl}/todos/[ids]` }, response: null });
    try {
      for (const id of createdIdsRef.current) {
        const res = await loggedFetch(`${baseUrl}/todos/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error(`Failed to delete todo #${id}: ${httpError(res)}`);
      }
      update(11, {
        status: "pass",
        detail: `Cleaned up ${createdIdsRef.current.length} test todos`,
        response: { status: 200, statusText: "OK", body: `Deleted ids: [${createdIdsRef.current.join(", ")}]` },
      });
      createdIdsRef.current = [];
      return true;
    } catch (e: unknown) {
      update(11, { status: "fail", detail: e instanceof Error ? e.message : String(e) });
      return false;
    }
  }

  // ── Run single / run all ───────────────────────────────────
  async function runSingle(index: number) {
    setRunningIndex(index);
    setExpandedIndex(index);
    const runners = [runStep0, runStep1, runStep2, runStep3, runStep4, runStep5, runStep6, runStep7, runStep8, runStep9, runStep10, runStep11];
    await runners[index]();
    setRunningIndex(null);
  }

  async function runAllTests() {
    setRunningAll(true);
    resetAll();
    await new Promise((r) => setTimeout(r, 50));

    const steps = [runStep0, runStep1, runStep2, runStep3, runStep4, runStep5, runStep6, runStep7, runStep8, runStep9, runStep10, runStep11];
    for (const step of steps) {
      if (!(await step())) { setRunningAll(false); return; }
    }
    setRunningAll(false);
  }

  const busy = runningAll || runningIndex !== null;
  const allPassed = tests.every((t) => t.status === "pass");
  const ranCount = tests.filter((t) => t.status !== "idle").length;
  const passCount = tests.filter((t) => t.status === "pass").length;
  const failCount = tests.filter((t) => t.status === "fail").length;

  function formatJson(raw: string): string {
    try { return JSON.stringify(JSON.parse(raw), null, 2); } catch { return raw; }
  }

  const methodColor: Record<string, string> = {
    GET: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    POST: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    PUT: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    DELETE: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
    PATCH: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Task 2 — Extended Test Suite</CardTitle>
            <CardDescription className="mt-1">
              Validates pagination, sorting, filtering, and assignment with {tests.length} sequential tests.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={resetAll} disabled={busy}>
              Reset
            </Button>
            <Button size="sm" onClick={runAllTests} disabled={busy}>
              {runningAll ? "Running…" : "▶ Run All"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Base URL */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium whitespace-nowrap">Base URL</label>
          <Input
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="http://localhost:4000"
            className="h-8 font-mono text-xs"
            disabled={busy}
          />
        </div>

        {/* Progress bar */}
        {ranCount > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span>{passCount + failCount} / {tests.length} completed</span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  failCount > 0 ? "bg-destructive" : "bg-green-500"
                }`}
                style={{ width: `${((passCount + failCount) / tests.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        <Separator />

        {/* Test list */}
        <div className="flex flex-col gap-1.5">
          {tests.map((test, i) => {
            const method = test.request?.method || test.name.split(" ")[0];
            const label = test.name.replace(/^(GET|POST|PUT|DELETE|PATCH)\s+\S+\s*—?\s*/, "");
            return (
              <div key={i}>
                <div
                  className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors cursor-pointer
                    ${test.status === "pass"
                      ? "border-green-200 bg-green-50/60 dark:border-green-800/60 dark:bg-green-900/20"
                      : test.status === "fail"
                      ? "border-red-200 bg-red-50/60 dark:border-red-800/60 dark:bg-red-900/20"
                      : test.status === "running"
                      ? "border-blue-200 bg-blue-50/40 dark:border-blue-800/40 dark:bg-blue-900/10"
                      : "border-border bg-card hover:bg-muted/50"
                    }
                    ${expandedIndex === i ? "rounded-b-none border-b-transparent" : ""}`}
                  onClick={() => toggleExpand(i)}
                >
                  <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold
                    ${test.status === "pass"
                      ? "bg-green-500 text-white"
                      : test.status === "fail"
                      ? "bg-red-500 text-white"
                      : test.status === "running"
                      ? "bg-blue-500 text-white animate-pulse"
                      : "bg-muted text-muted-foreground"
                    }`}>
                    {test.status === "pass" ? "✓" : test.status === "fail" ? "✗" : i + 1}
                  </span>

                  <div className="flex flex-1 items-center gap-2 min-w-0">
                    <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold leading-none ${methodColor[method] || "bg-muted text-muted-foreground"}`}>
                      {method}
                    </span>
                    <span className="font-medium truncate">{label}</span>
                  </div>

                  {test.detail && (
                    <span className={`hidden sm:inline text-xs truncate max-w-[180px] ${
                      test.status === "fail" ? "text-destructive" : "text-muted-foreground"
                    }`}>
                      {test.detail}
                    </span>
                  )}

                  <span className="text-[10px] text-muted-foreground">
                    {expandedIndex === i ? "▲" : "▼"}
                  </span>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={(e) => { e.stopPropagation(); runSingle(i); }}
                    disabled={busy}
                  >
                    Run
                  </Button>
                </div>

                {expandedIndex === i && (
                  <div className="rounded-b-lg border border-t-0 border-border bg-muted/30 dark:bg-muted/10 px-4 py-3 space-y-3">
                    {test.status === "idle" ? (
                      <p className="text-xs text-muted-foreground italic">
                        Hit &quot;Run&quot; to execute this test and see the HTTP request and response.
                      </p>
                    ) : (
                      <>
                        {test.request && (
                          <div>
                            <div className="mb-1.5 flex items-center gap-2">
                              <span className="inline-flex items-center rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                                REQUEST
                              </span>
                              <code className="text-xs font-mono text-muted-foreground">
                                {test.request.method} {test.request.url}
                              </code>
                            </div>
                            {test.request.body ? (
                              <pre className="rounded-md bg-background border border-border p-3 text-xs font-mono overflow-x-auto leading-relaxed">
                                {formatJson(test.request.body)}
                              </pre>
                            ) : (
                              <p className="text-xs text-muted-foreground italic">No request body</p>
                            )}
                          </div>
                        )}
                        {test.response && (
                          <div>
                            <div className="mb-1.5 flex items-center gap-2">
                              <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold
                                ${test.response.status && test.response.status < 400
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                                  : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                                }`}>
                                RESPONSE
                              </span>
                              <code className="text-xs font-mono text-muted-foreground">
                                {test.response.status} {test.response.statusText}
                              </code>
                            </div>
                            <pre className="rounded-md bg-background border border-border p-3 text-xs font-mono overflow-x-auto max-h-48 overflow-y-auto leading-relaxed">
                              {formatJson(test.response.body)}
                            </pre>
                          </div>
                        )}
                        {test.status === "running" && (
                          <p className="text-xs text-muted-foreground animate-pulse">Waiting for response…</p>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {allPassed && (
          <Alert>
            <AlertDescription className="text-center font-semibold">
              🎉 All {tests.length} tests passed — pagination, sorting, filtering, and assignment all work!
            </AlertDescription>
          </Alert>
        )}

        {ranCount > 0 && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Results:</span>
            <Badge variant="default">{passCount} passed</Badge>
            {failCount > 0 && (
              <Badge variant="destructive">{failCount} failed</Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
