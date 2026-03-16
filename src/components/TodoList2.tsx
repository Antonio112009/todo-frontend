"use client";

import { Todo } from "@/types/todo";
import TodoItem2 from "./TodoItem2";

interface TodoList2Props {
  todos: Todo[];
  onToggle: (id: number, completed: boolean) => void;
  onDelete: (id: number) => void;
  onAssign: (id: number, fullname: string | null) => void;
}

export default function TodoList2({ todos, onToggle, onDelete, onAssign }: TodoList2Props) {
  if (todos.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        No todos match your filters.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {todos.map((todo) => (
        <TodoItem2
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onAssign={onAssign}
        />
      ))}
    </ul>
  );
}
