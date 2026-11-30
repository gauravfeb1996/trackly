import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/app/_components/ui/button";

interface PaginationProps {
  currentPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  isFetching: boolean;
  itemCount: number;
  itemLabel: string;
  onPageChange: (page: number) => void;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

function Pagination({
  currentPage,
  hasNextPage,
  hasPrevPage,
  isFetching,
  itemCount,
  itemLabel,
  onPageChange,
  pageSize,
  totalCount,
  totalPages,
}: PaginationProps) {
  const visiblePages = Array.from(
    { length: totalPages },
    (_, index) => index + 1,
  ).filter(
    (pageNumber) =>
      pageNumber === 1 ||
      pageNumber === totalPages ||
      Math.abs(pageNumber - currentPage) <= 1,
  );
  const startItem = itemCount > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endItem = (currentPage - 1) * pageSize + itemCount;
  const itemLabelTitle =
    itemLabel.charAt(0).toUpperCase() + itemLabel.slice(1);

  return (
    <div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-muted">
        Showing {startItem}-{endItem} of {totalCount} {itemLabel}
      </p>

      <nav
        className="flex items-center gap-1"
        aria-label={`${itemLabelTitle} pagination`}
      >
        <Button
          variant="outline"
          size="icon"
          disabled={!hasPrevPage || isFetching}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" />
        </Button>

        {visiblePages.map((pageNumber) => (
          <Button
            key={pageNumber}
            variant={pageNumber === currentPage ? "primary" : "outline"}
            size="icon"
            disabled={isFetching}
            onClick={() => onPageChange(pageNumber)}
            aria-current={pageNumber === currentPage ? "page" : undefined}
          >
            {pageNumber}
          </Button>
        ))}

        <Button
          variant="outline"
          size="icon"
          disabled={!hasNextPage || isFetching}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" />
        </Button>
      </nav>
    </div>
  );
}

export { Pagination };
