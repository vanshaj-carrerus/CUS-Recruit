"use client";

import { useEffect, useState } from "react";

type TodoItem = {
  id: string;
  text: string;
  done: boolean;
};

function storageKey(userId: string | undefined) {
  return `cus-recruit:dashboard-todos:${userId ?? "guest"}`;
}

export function MyTodosWidget({ userId }: { userId: string | undefined }) {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [draft, setDraft] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(storageKey(userId));
      const parsed = raw ? (JSON.parse(raw) as TodoItem[]) : [];
      setTodos(Array.isArray(parsed) ? parsed : []);
    } catch {
      setTodos([]);
    }
    setHydrated(true);
  }, [userId]);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(storageKey(userId), JSON.stringify(todos));
    } catch {
      // ignore quota / privacy-mode errors
    }
  }, [todos, userId, hydrated]);

  const addTodo = () => {
    const text = draft.trim();
    if (!text) return;
    setTodos((prev) => [{ id: `${Date.now()}`, text, done: false }, ...prev]);
    setDraft("");
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    );
  };

  const removeTodo = (id: string) => {
    setTodos((prev) => prev.filter((item) => item.id !== id));
  };

  const remaining = todos.filter((t) => !t.done).length;

  return (
    <section className="flex h-full flex-col rounded-[20px] border border-border/60 bg-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-foreground">My To-Dos</h2>
        <span className="text-[11px] font-semibold text-foreground/45">
          {remaining} open
        </span>
      </div>

      <div className="mt-4 flex-1">
        <div className="relative">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addTodo();
            }}
            placeholder="Add a reminder…"
            className="h-10 w-full min-w-0 rounded-xl border border-transparent bg-secondary/60 pl-3 pr-11 text-sm text-foreground placeholder:text-foreground/35 focus:border-primary/40 focus:bg-surface focus:outline-none"
          />
          <button
            type="button"
            onClick={addTodo}
            aria-label="Add to-do"
            className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 cursor-pointer place-content-center rounded-md bg-primary text-primary-foreground transition hover:opacity-90 active:scale-90"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {todos.length === 0 ? (
          <p className="mt-6 text-xs italic text-foreground/40">
            Nothing on your list yet. Jot down a quick reminder.
          </p>
        ) : (
          <ul className="mt-4 max-h-56 space-y-1.5 overflow-y-auto pr-1">
            {todos.map((item) => (
              <li
                key={item.id}
                className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition hover:bg-muted/50"
              >
                <button
                  type="button"
                  onClick={() => toggleTodo(item.id)}
                  aria-label={item.done ? "Mark as not done" : "Mark as done"}
                  className={`grid h-4.5 w-4.5 shrink-0 place-content-center rounded-full border transition ${
                    item.done
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-transparent"
                  }`}
                >
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </button>
                <span
                  className={`min-w-0 flex-1 truncate text-sm ${
                    item.done ? "text-foreground/35 line-through" : "text-foreground/80"
                  }`}
                >
                  {item.text}
                </span>
                <button
                  type="button"
                  onClick={() => removeTodo(item.id)}
                  aria-label="Remove to-do"
                  className="shrink-0 text-foreground/25 opacity-0 transition hover:text-destructive group-hover:opacity-100"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
