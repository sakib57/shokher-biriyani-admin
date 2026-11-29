"use client";
import { useState, useMemo, useEffect } from "react";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  Loader2,
} from "lucide-react";
import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/index";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  className?: string;
  render?: (row: T) => React.ReactNode;
}

interface DataTableProps<T extends Record<string, unknown>> {
  data?: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  searchKeys?: (keyof T)[];
  pageSize?: number;
  actions?: (row: T) => React.ReactNode;
  emptyMessage?: string;
  toolbar?: React.ReactNode;

  // 🆕 Backend pagination props
  serverSide?: boolean;
  totalCount?: number;
  loading?: boolean;
  onPageChange?: (page: number) => void;
  onSearchChange?: (search: string) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onSortChange?: (sortKey: string, sortDir: "asc" | "desc") => void;
  currentPage?: number;
  currentPageSize?: number;
}

export function DataTable<T extends Record<string, unknown>>({
  data = [],
  columns,
  searchPlaceholder = "Search...",
  searchKeys = [],
  pageSize: defaultPS = 10,
  actions,
  emptyMessage = "No records found.",
  toolbar,

  // 🆕 Server-side props
  serverSide = false,
  totalCount = 0,
  loading = false,
  onPageChange,
  onSearchChange,
  onPageSizeChange,
  onSortChange,
  currentPage = 1,
  currentPageSize = 10,
}: DataTableProps<T>) {
  // Local state for client-side
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [ps, setPs] = useState(defaultPS);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  // Debounce search for server-side
  // const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      // setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // 🔥 Client-side filtering
  const filtered = useMemo(() => {
    if (serverSide) return data;

    let list = data;
    if (search && searchKeys.length > 0) {
      const q = search.toLowerCase();
      list = list.filter((r) =>
        searchKeys.some((k) =>
          String(r[k] ?? "")
            .toLowerCase()
            .includes(q),
        ),
      );
    }
    if (sortKey && !serverSide) {
      list = [...list].sort((a, b) => {
        const cmp = String(a[sortKey] ?? "").localeCompare(
          String(b[sortKey] ?? ""),
          undefined,
          { numeric: true },
        );
        return sortDir == "asc" ? cmp : -cmp;
      });
    }
    return list;
  }, [data, search, searchKeys, sortKey, sortDir, serverSide]);

  // 🆕 Server-side handlers
  const handleSearch = (value: string) => {
    setSearch(value);
    if (serverSide && onSearchChange) {
      onSearchChange(value);
    }
    if (!serverSide) setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (serverSide && onPageChange) {
      onPageChange(newPage);
    } else {
      setPage(newPage);
    }
  };

  const handlePageSizeChange = (value: string) => {
    const newSize = Number(value);
    setPs(newSize);
    if (serverSide && onPageSizeChange) {
      onPageSizeChange(newSize);
    } else {
      setPage(1);
    }
  };

  const handleSort = (key: string) => {
    if (sortKey == key) {
      const newDir = sortDir == "asc" ? "desc" : "asc";
      setSortDir(newDir);
      if (serverSide && onSortChange) {
        onSortChange(key, newDir);
      }
    } else {
      setSortKey(key);
      setSortDir("asc");
      if (serverSide && onSortChange) {
        onSortChange(key, "asc");
      }
    }
    if (!serverSide) setPage(1);
  };

  // 🔥 Calculate pagination
  const total = serverSide ? totalCount : filtered.length;
  const pageSize = serverSide ? currentPageSize : ps;
  const currentPageNum = serverSide ? currentPage : page;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const rows = serverSide ? data : filtered.slice((page - 1) * ps, page * ps);

  // console.log("Current Page1", typeof currentPageNum);
  // console.log("Current Page2", currentPageNum == 1 ? "dis" : "enb");
  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-44">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-8 h-9 bg-white"
          />
        </div>
        {toolbar}
        <div className="flex items-center gap-1.5 ml-auto">
          <span className="text-xs text-muted-foreground">Show</span>
          <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
            <SelectTrigger className="w-16 h-9 text-xs bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[10, 20, 50].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50/80">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={cn(
                      "px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap",
                      col.className,
                    )}
                  >
                    {col.sortable ? (
                      <button
                        onClick={() => handleSort(col.key)}
                        className="flex items-center gap-1 hover:text-foreground transition-colors"
                      >
                        {col.label}
                        <ArrowUpDown className="w-3 h-3 opacity-40" />
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                ))}
                {actions && (
                  <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={columns.length + (actions ? 1 : 0)}
                    className="px-4 py-16 text-center"
                  >
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground mt-2">
                      Loading...
                    </p>
                  </td>
                </tr>
              ) : rows.length == 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (actions ? 1 : 0)}
                    className="px-4 py-16 text-center text-muted-foreground text-sm"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                rows.map((row, i) => (
                  <tr key={i} className="hover:bg-gray-50/60 transition-colors">
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn("px-4 py-3", col.className)}
                      >
                        {col.render
                          ? col.render(row)
                          : String(row[col.key] ?? "—")}
                      </td>
                    ))}
                    {actions && (
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {actions(row)}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {loading
            ? "Loading..."
            : total == 0
              ? "No results"
              : `${(currentPageNum - 1) * pageSize + 1}–${Math.min(
                  currentPageNum * pageSize,
                  total,
                )} of ${total}`}
        </p>
        <div className="flex items-center gap-1">
          {[
            {
              I: ChevronsLeft,
              a: () => handlePageChange(1),
              d: currentPageNum == 1 || loading,
            },
            {
              I: ChevronLeft,
              a: () => handlePageChange(currentPageNum - 1),
              d: currentPageNum == 1 || loading,
            },
            {
              I: ChevronRight,
              a: () => handlePageChange(currentPageNum + 1),
              d: currentPageNum >= pages || loading,
            },
            {
              I: ChevronsRight,
              a: () => handlePageChange(pages),
              d: currentPageNum >= pages || loading,
            },
          ].map(({ I, a, d }, i) => (
            <button
              key={i}
              onClick={a}
              disabled={d}
              className="w-7 h-7 flex items-center justify-center rounded border bg-white text-muted-foreground hover:text-foreground hover:border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <I className="w-3.5 h-3.5" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
