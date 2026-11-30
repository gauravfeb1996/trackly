
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  List,
  Plus,
  Search,
} from "lucide-react";

import {
  ApplicationsTable,
  type Application,
} from "@/app/_components/applications/applications-table";

import { HeaderActions } from "@/app/_components/dashboard/header-actions";
import { PageHeader } from "@/app/_components/dashboard/page-header";
import { Button } from "@/app/_components/ui/button";
import { Card } from "@/app/_components/ui/card";
import { Input } from "@/app/_components/ui/input";
import { Pagination } from "@/app/_components/ui/pagination";
import { Select } from "@/app/_components/ui/select";
import { cn } from "@/lib/utils";
import { useApiQuery } from "../hooks/use-api-query";

// API response type
interface ApplicationsResponse {
  success: boolean;
  data: Application[];
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export default function Page() {
  // Pagination
  const [page, setPage] = useState(1);
  const limit = 10;

  // Filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [stage, setStage] = useState("all");
  const [status, setStatus] = useState("all");

  // View
  const [view, setView] = useState<"list" | "grid">("list");

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // API query parameters
  const params = {
    page,
    limit,
    search: debouncedSearch,
    stage: stage === "all" ? "" : stage,
    status: status === "all" ? "" : status,
  };

  // Fetch applications
  const {
    data: response,
    isLoading,
    isFetching,
    error,
  } = useApiQuery<ApplicationsResponse>(
    ["applications"],
    "/api/applications",
    params,
    {
      placeholderData: (previousData) => previousData,
    }
  );

  const applications = response?.data ?? [];
  const pagination = response?.pagination;

  const totalPages = pagination?.totalPages ?? 0;
  const totalCount = pagination?.totalCount ?? 0;

  // Reset page when filters change
  const handleStageChange = (value: string) => {
    setStage(value);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader>
        <HeaderActions />
      </PageHeader>

      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Applications
          </h1>

          <p className="mt-1 text-muted">
            Track all your job applications in one place.
          </p>
        </div>

        <Button variant="primary" asChild>
          <Link href="/applications/create">
            <Plus className="size-4" />
            Add Application
          </Link>
        </Button>
      </div>

      {/* API error */}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          Failed to load applications. Please try again.
        </p>
      )}

      <Card className="p-4">
        {/* Filters */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative flex-1 lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />

            <Input
              placeholder="Search by company or role..."
              className="h-11 pl-10"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Stage */}
            <Select
              options={[
                { value: "all", label: "All Stages" },
                { value: "applied", label: "Applied" },
                { value: "interview", label: "Interview" },
                { value: "phone-screen", label: "Phone Screen" },
                { value: "offer", label: "Offer" },
                { value: "rejected", label: "Rejected" },
              ]}
              value={stage}
              onChange={handleStageChange}
            />

            {/* Status */}
            <Select
              options={[
                { value: "all", label: "All Status" },
                { value: "active", label: "Active" },
                { value: "offer", label: "Offer" },
                { value: "rejected", label: "Rejected" },
              ]}
              value={status}
              onChange={handleStatusChange}
            />

            {/* View toggle */}
            <div className="flex items-center rounded-xl border border-input bg-background p-1">
              <button
                type="button"
                onClick={() => setView("list")}
                className={cn(
                  "grid size-8 place-items-center rounded-lg transition-colors",
                  view === "list"
                    ? "bg-secondary text-primary"
                    : "text-muted hover:text-foreground"
                )}
                aria-label="List view"
                aria-pressed={view === "list"}
              >
                <List className="size-4" />
              </button>

              <button
                type="button"
                onClick={() => setView("grid")}
                className={cn(
                  "grid size-8 place-items-center rounded-lg transition-colors",
                  view === "grid"
                    ? "bg-secondary text-primary"
                    : "text-muted hover:text-foreground"
                )}
                aria-label="Grid view"
                aria-pressed={view === "grid"}
              >
                <LayoutGrid className="size-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Fetching indicator */}
        {isFetching && !isLoading && (
          <p
            className="mt-3 text-xs text-muted"
            aria-live="polite"
          >
            Updating applications...
          </p>
        )}

        {/* Applications */}
        <div className="mt-4">
          {isLoading ? (
            <div className="py-12 text-center text-muted">
              Loading applications...
            </div>
          ) : error ? (
            <div className="py-12 text-center text-muted">
              Unable to display applications.
            </div>
          ) : applications.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-medium">
                No applications found
              </p>

              <p className="mt-1 text-sm text-muted">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <ApplicationsTable data={applications} />
          )}
        </div>

        {/* Pagination */}
        <Pagination
          currentPage={page}
          hasNextPage={pagination?.hasNextPage ?? false}
          hasPrevPage={pagination?.hasPrevPage ?? false}
          isFetching={isFetching}
          itemCount={applications.length}
          itemLabel="applications"
          onPageChange={setPage}
          pageSize={limit}
          totalCount={totalCount}
          totalPages={totalPages}
        />
      </Card>
    </div>
  );
}
