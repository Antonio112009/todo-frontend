"use client";

import { Input } from "@/components/ui/input";

interface TodoFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  completedFilter: string;
  onCompletedFilterChange: (value: string) => void;
  sortBy: string;
  onSortByChange: (value: string) => void;
  order: string;
  onOrderChange: (value: string) => void;
  limit: number;
  onLimitChange: (value: number) => void;
}

const selectClass =
  "h-8 rounded-md border border-input bg-background px-2 text-xs ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer";

export default function TodoFilters({
  search,
  onSearchChange,
  completedFilter,
  onCompletedFilterChange,
  sortBy,
  onSortByChange,
  order,
  onOrderChange,
  limit,
  onLimitChange,
}: TodoFiltersProps) {
  return (
    <div className="space-y-3">
      {/* Search */}
      <Input
        type="text"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search todos…"
        className="h-8 text-xs"
      />

      {/* Filter row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Status filter */}
        <div className="flex items-center gap-1.5">
          <label className="text-xs font-medium text-muted-foreground whitespace-nowrap">Status</label>
          <select
            value={completedFilter}
            onChange={(e) => onCompletedFilterChange(e.target.value)}
            className={selectClass}
          >
            <option value="all">All</option>
            <option value="false">Active</option>
            <option value="true">Completed</option>
          </select>
        </div>

        {/* Sort by */}
        <div className="flex items-center gap-1.5">
          <label className="text-xs font-medium text-muted-foreground whitespace-nowrap">Sort</label>
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            className={selectClass}
          >
            <option value="id">ID</option>
            <option value="title">Title</option>
            <option value="completed">Status</option>
          </select>
        </div>

        {/* Order */}
        <select
          value={order}
          onChange={(e) => onOrderChange(e.target.value)}
          className={selectClass}
        >
          <option value="asc">Asc ↑</option>
          <option value="desc">Desc ↓</option>
        </select>

        {/* Per page */}
        <div className="flex items-center gap-1.5 ml-auto">
          <label className="text-xs font-medium text-muted-foreground whitespace-nowrap">Per page</label>
          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className={selectClass}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>
    </div>
  );
}
