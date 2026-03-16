# Backend API Contract

The frontend expects the following REST API endpoints.
The base URL is configured via `NEXT_PUBLIC_API_URL` env variable (default: `http://localhost:4000`).

## Data Model

```json
{
  "id": 1,
  "title": "Buy groceries",
  "completed": false,
  "assignee": null
}
```

The `assignee` field is `null` by default and can be set via the assign endpoint.

## Endpoints

### Task 1 — Basic CRUD

### GET /todos
Returns a JSON array of all todos. Supports optional query parameters for pagination, sorting, and filtering.

**Query Parameters (all optional):**
| Parameter  | Type    | Description                                         | Example                  |
|------------|---------|-----------------------------------------------------|--------------------------|
| `page`     | number  | Page number (1-based, default: 1)                   | `?page=2`                |
| `limit`    | number  | Items per page (default: all)                       | `?limit=5`               |
| `sortBy`   | string  | Field to sort by: `id`, `title`, `completed`        | `?sortBy=title`          |
| `order`    | string  | Sort direction: `asc` or `desc` (default: `asc`)   | `?order=desc`            |
| `completed`| boolean | Filter by completion status                         | `?completed=true`        |
| `search`   | string  | Filter todos whose title contains this string       | `?search=groceries`      |

**Response:** `200 OK`
```json
{
  "data": [
    { "id": 1, "title": "Buy groceries", "completed": false, "assignee": null },
    { "id": 2, "title": "Walk the dog", "completed": true, "assignee": "Polina" }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

> **Backward compatibility:** If no pagination params are provided, the backend MAY return a plain array (Task 1 behavior) or the paginated envelope above. The frontend handles both.

---

### POST /todos
Creates a new todo.

**Request body:**
```json
{ "title": "Buy groceries" }
```

**Response:** `201 Created`
```json
{ "id": 3, "title": "Buy groceries", "completed": false, "assignee": null }
```

---

### PUT /todos/:id
Updates an existing todo (toggle completed, edit title).

**Request body** (all fields optional):
```json
{ "completed": true }
```

**Response:** `200 OK`
```json
{ "id": 1, "title": "Buy groceries", "completed": true, "assignee": null }
```

---

### DELETE /todos/:id
Deletes a todo.

**Response:** `200 OK` or `204 No Content`

---

### Task 2 — Assignment

### PATCH /todos/:id/assign
Assigns a person to a todo.

**Request body:**
```json
{ "fullname": "Polina" }
```

**Response:** `200 OK`
```json
{ "id": 1, "title": "Buy groceries", "completed": false, "assignee": "Polina" }
```

To unassign, send:
```json
{ "fullname": null }
```

---

## CORS
The backend must allow CORS requests from `http://localhost:3000` (the frontend dev server).
