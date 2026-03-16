"use client";

import { useState } from "react";
import { Todo } from "@/types/todo";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface TodoItem2Props {
  todo: Todo;
  onToggle: (id: number, completed: boolean) => void;
  onDelete: (id: number) => void;
  onAssign: (id: number, fullname: string | null) => void;
}

export default function TodoItem2({ todo, onToggle, onDelete, onAssign }: TodoItem2Props) {
  const [assigning, setAssigning] = useState(false);
  const [name, setName] = useState("");

  function handleAssignSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAssign(todo.id, trimmed);
    setName("");
    setAssigning(false);
  }

  return (
    <li className="flex flex-col gap-2 rounded-lg border bg-card px-4 py-3 transition-all hover:shadow-sm">
      <div className="flex items-center gap-3">
        <Checkbox
          checked={todo.completed}
          onCheckedChange={() => onToggle(todo.id, !todo.completed)}
          className="cursor-pointer"
        />
        <div className="flex flex-1 flex-col gap-1 min-w-0">
          <span
            className={`text-sm transition-all ${
              todo.completed
                ? "text-muted-foreground line-through"
                : "text-foreground"
            }`}
          >
            {todo.title}
          </span>
          {todo.assignee && (
            <div className="flex items-center gap-1.5">
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                👤 {todo.assignee}
              </Badge>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => onAssign(todo.id, null)}
                className="h-4 w-4 text-muted-foreground hover:text-destructive"
                aria-label="Unassign"
              >
                ✕
              </Button>
            </div>
          )}
        </div>
        <div className="flex items-center gap-1">
          {!todo.assignee && !assigning && (
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setAssigning(true)}
              className="text-muted-foreground hover:text-foreground"
            >
              Assign
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onDelete(todo.id)}
            aria-label={`Delete "${todo.title}"`}
            className="text-destructive hover:text-destructive"
          >
            ✕
          </Button>
        </div>
      </div>

      {assigning && (
        <form onSubmit={handleAssignSubmit} className="flex items-center gap-2 pl-8">
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name…"
            className="h-7 text-xs flex-1"
            autoFocus
          />
          <Button type="submit" size="xs" disabled={!name.trim()}>
            Assign
          </Button>
          <Button type="button" variant="ghost" size="xs" onClick={() => { setAssigning(false); setName(""); }}>
            Cancel
          </Button>
        </form>
      )}
    </li>
  );
}
