"use client";

import { useEffect, useState, useCallback } from "react";
import { Todo, PaginatedResponse } from "@/types/todo";
import TodoForm from "@/components/TodoForm";
import TodoList2 from "@/components/TodoList2";
import TodoFilters from "@/components/TodoFilters";
import Pagination from "@/components/Pagination";
import { useLoggedFetch } from "@/hooks/useLoggedFetch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function Task2Page() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loggedFetch = useLoggedFetch("app");

  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filtering
  const [search, setSearch] = useState("");
  const [completedFilter, setCompletedFilter] = useState("all");

  // Sorting
  const [sortBy, setSortBy] = useState("id");
  const [order, setOrder] = useState("asc");

  const fetchTodos = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(limit));
      if (sortBy) params.set("sortBy", sortBy);
      if (order) params.set("order", order);
      if (completedFilter !== "all") params.set("completed", completedFilter);
      if (search.trim()) params.set("search", search.trim());

      const res = await loggedFetch(`${API_BASE_URL}/todos?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch todos");
      const data = await res.json();

      // Handle both paginated and plain array responses
      if (Array.isArray(data)) {
        setTodos(data);
        setTotal(data.length);
        setTotalPages(1);
      } else {
        const paginated = data as PaginatedResponse;
        setTodos(paginated.data);
        setTotal(paginated.pagination.total);
        setTotalPages(paginated.pagination.totalPages);
      }
    } catch {
      setError(
        "Could not connect to the backend. Make sure the API server is running."
      );
    } finally {
      setLoading(false);
    }
  }, [loggedFetch, page, limit, sortBy, order, completedFilter, search]);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [search, completedFilter, sortBy, order, limit]);

  async function handleAdd(title: string) {
    try {
      const res = await loggedFetch(`${API_BASE_URL}/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error("Failed to create todo");
      await fetchTodos();
    } catch {
      setError("Failed to add todo. Check backend connection.");
    }
  }

  async function handleToggle(id: number, completed: boolean) {
    try {
      const res = await loggedFetch(`${API_BASE_URL}/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      });
      if (!res.ok) throw new Error("Failed to update todo");
      const updated = await res.json();
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch {
      setError("Failed to update todo. Check backend connection.");
    }
  }

  async function handleDelete(id: number) {
    try {
      const res = await loggedFetch(`${API_BASE_URL}/todos/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete todo");
      await fetchTodos();
    } catch {
      setError("Failed to delete todo. Check backend connection.");
    }
  }

  async function handleAssign(id: number, fullname: string | null) {
    try {
      const res = await loggedFetch(`${API_BASE_URL}/todos/${id}/assign`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullname }),
      });
      if (!res.ok) throw new Error("Failed to assign todo");
      const updated = await res.json();
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch {
      setError("Failed to assign todo. Check backend connection.");
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4">
        <TodoForm onAdd={handleAdd} />

        <Separator />

        <TodoFilters
          search={search}
          onSearchChange={setSearch}
          completedFilter={completedFilter}
          onCompletedFilterChange={setCompletedFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          order={order}
          onOrderChange={setOrder}
          limit={limit}
          onLimitChange={setLimit}
        />

        {error && (
          <Alert variant="destructive">
            <AlertDescription className="flex items-center justify-between">
              {error}
              <Button variant="link" size="sm" onClick={fetchTodos}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {loading ? (
          <p className="py-8 text-center text-muted-foreground">Loading…</p>
        ) : (
          <>
            <TodoList2
              todos={todos}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onAssign={handleAssign}
            />
            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              onPageChange={setPage}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
