import { Todo, CreateTodoRequest, UpdateTodoRequest, AssignTodoRequest, PaginatedResponse, TodoQueryParams } from "@/types/todo";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function getTodos(): Promise<Todo[]> {
  const res = await fetch(`${API_BASE_URL}/todos`);
  if (!res.ok) throw new Error("Failed to fetch todos");
  return res.json();
}

type FetchFn = (input: string, init?: RequestInit) => Promise<Response>;

export function buildTodosUrl(params?: TodoQueryParams): string {
  const url = new URL(`${API_BASE_URL}/todos`);
  if (params) {
    if (params.page != null) url.searchParams.set("page", String(params.page));
    if (params.limit != null) url.searchParams.set("limit", String(params.limit));
    if (params.sortBy) url.searchParams.set("sortBy", params.sortBy);
    if (params.order) url.searchParams.set("order", params.order);
    if (params.completed != null) url.searchParams.set("completed", String(params.completed));
    if (params.search) url.searchParams.set("search", params.search);
  }
  return url.toString();
}

export async function getTodosPaginated(params?: TodoQueryParams, fetchFn: FetchFn = fetch): Promise<PaginatedResponse> {
  const res = await fetchFn(buildTodosUrl(params));
  if (!res.ok) throw new Error("Failed to fetch todos");
  return res.json();
}

export async function createTodo(data: CreateTodoRequest): Promise<Todo> {
  const res = await fetch(`${API_BASE_URL}/todos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create todo");
  return res.json();
}

export async function updateTodo(id: number, data: UpdateTodoRequest): Promise<Todo> {
  const res = await fetch(`${API_BASE_URL}/todos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update todo");
  return res.json();
}

export async function deleteTodo(id: number): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/todos/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete todo");
}

export async function assignTodo(id: number, data: AssignTodoRequest): Promise<Todo> {
  const res = await fetch(`${API_BASE_URL}/todos/${id}/assign`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to assign todo");
  return res.json();
}
