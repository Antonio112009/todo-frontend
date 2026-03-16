"use client";

import { Button } from "@/components/ui/button";

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, total, onPageChange }: PaginationProps) {
  if (totalPages <= 1) {
    return (
      <p className="text-sm text-muted-foreground">
        {total} item{total !== 1 ? "s" : ""} total
      </p>
    );
  }

  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-muted-foreground">
        Page {page} of {totalPages} ({total} item{total !== 1 ? "s" : ""})
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="xs"
          onClick={() => onPageChange(1)}
          disabled={page <= 1}
        >
          ««
        </Button>
        <Button
          variant="outline"
          size="xs"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          ‹ Prev
        </Button>
        <Button
          variant="outline"
          size="xs"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Next ›
        </Button>
        <Button
          variant="outline"
          size="xs"
          onClick={() => onPageChange(totalPages)}
          disabled={page >= totalPages}
        >
          »»
        </Button>
      </div>
    </div>
  );
}
