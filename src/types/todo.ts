export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  assignee?: string | null;
}

export interface CreateTodoRequest {
  title: string;
}

export interface UpdateTodoRequest {
  title?: string;
  completed?: boolean;
}

export interface AssignTodoRequest {
  fullname: string | null;
}

export interface PaginatedResponse {
  data: Todo[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface TodoQueryParams {
  page?: number;
  limit?: number;
  sortBy?: "id" | "title" | "completed";
  order?: "asc" | "desc";
  completed?: boolean;
  search?: string;
}
