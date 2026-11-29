"use client";
import { useMemo, useState } from "react";
import { UserCheck, UserX, Eye } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { DataTable } from "@/components/ui/DataTable";
import {
  Badge,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Avatar,
  AvatarFallback,
} from "@/components/ui/index";
// import {
//   adminUsers,
//   type AdminUser,
//   type UserRole,
//   type UserStatus,
// } from "@/data/mock";
import { formatPrice, formatDate } from "@/lib/utils";
// import { toast } from "@/components/ui/index";
import { useFetch } from "@/hooks/useFetch";
import { userApi } from "@/lib/apiService";
import {
  AdminUser,
  IUser,
  UserRole,
  UserStatus,
} from "@/interfaces/user.interface";
import { IPaginatedResponse } from "@/interfaces";

const ROLE_BADGE: Record<UserRole, "info" | "destructive" | "purple"> = {
  customer: "info",
  admin: "destructive",
  vendor: "purple",
};
const STATUS_BADGE: Record<
  UserStatus,
  "success" | "secondary" | "destructive"
> = {
  active: "success",
  inactive: "secondary",
  suspended: "destructive",
};
const TIER_BADGE: Record<string, "warning" | "secondary" | "info" | "purple"> =
  {
    bronze: "warning",
    silver: "secondary",
    gold: "info",
    platinum: "purple",
  };

export default function UsersPage() {
  // const [users, setUsers] = useState(adminUsers);
  const {
    data: raw,
    // loading,
    // error,
    // refetch,
  } = useFetch<IPaginatedResponse<IUser>>(userApi.list, []);
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  // Extract orders array from paginated response
  const users = useMemo(() => {
    console.log("Raw", raw);
    if (!raw) return [];
    // Check if it's a paginated response
    if (Array.isArray(raw)) return raw;
    if (raw && "data" in raw && Array.isArray(raw.data)) return raw.data;
    return [];
  }, [raw]);

  // Get pagination info if needed
  // const paginationInfo = useMemo(() => {
  //   if (raw && !Array.isArray(raw) && "total" in raw) {
  //     return {
  //       total: raw.total,
  //       meta: {
  //         page: raw.meta.page,
  //         limit: raw.meta.limit,
  //         totalPages: raw.meta.totalPages,
  //       },
  //     };
  //   }
  //   return null;
  // }, [raw]);

  const filtered = users.filter((u) => {
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
    if (statusFilter !== "all" && u.status !== statusFilter) return false;
    return true;
  });

  // const toggleStatus = (id: string) => {
  //   setUsers((prev) =>
  //     prev.map((u) =>
  //       u.id === id
  //         ? { ...u, status: u.status === "active" ? "suspended" : "active" }
  //         : u,
  //     ),
  //   );
  //   toast({ title: "User status updated", variant: "success" });
  // };

  const columns = [
    {
      key: "name",
      label: "User",
      className: "min-w-[200px]",
      render: (row: IUser) => (
        <div className="flex items-center gap-2.5">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="bg-gradient-to-br from-gray-200 to-gray-300 text-gray-700 text-xs font-bold">
              {row.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-800 truncate">
              {row.name}
            </p>
            <p className="text-[10px] text-muted-foreground truncate">
              {row.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "phone",
      label: "Phone",
      render: (row: IUser) => (
        <span className="text-xs text-gray-600 font-mono">{row.phone}</span>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (row: IUser) => (
        <Badge
          variant={ROLE_BADGE[row.role]}
          className="text-[10px] capitalize"
        >
          {row.role}
        </Badge>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row: IUser) => (
        <Badge
          variant={STATUS_BADGE[row.status]}
          className="text-[10px] capitalize"
        >
          {row.status}
        </Badge>
      ),
    },
    {
      key: "orders",
      label: "Orders",
      sortable: true,
      render: (row: IUser) => (
        <span className="text-xs font-semibold text-gray-700">
          {row.orders}
        </span>
      ),
    },
    {
      key: "totalSpent",
      label: "Total Spent",
      sortable: true,
      render: (row: IUser) => (
        <span className="text-xs font-bold text-brand">
          {formatPrice(row.totalSpent)}
        </span>
      ),
    },
    {
      key: "rewardTier",
      label: "Tier",
      render: (row: IUser) => (
        <Badge
          variant={TIER_BADGE[row.rewardTier]}
          className="text-[10px] capitalize"
        >
          {row.rewardTier}
        </Badge>
      ),
    },
    {
      key: "joinedAt",
      label: "Joined",
      sortable: true,
      render: (row: IUser) => (
        <span className="text-xs text-muted-foreground">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <AdminLayout title="Customers">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">All Customers</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {users.length} total users
            </p>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              label: "Total Users",
              value: users.length,
              color: "text-gray-800",
            },
            {
              label: "Active",
              value: users.filter((u) => u.status === "active").length,
              color: "text-green-600",
            },
            {
              label: "Suspended",
              value: users.filter((u) => u.status === "suspended").length,
              color: "text-red-500",
            },
            {
              label: "Vendors",
              value: users.filter((u) => u.role === "vendor").length,
              color: "text-purple-600",
            },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border px-4 py-3">
              <p className="text-[11px] text-muted-foreground font-medium">
                {s.label}
              </p>
              <p className={`text-xl font-black mt-0.5 ${s.color}`}>
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Table */}
        <DataTable
          data={filtered as unknown as Record<string, unknown>[]}
          columns={columns as unknown as Column<Record<string, unknown>>[]}
          searchPlaceholder="Search by name, email, phone..."
          searchKeys={
            ["name", "email", "phone"] as (keyof Record<string, unknown>)[]
          }
          pageSize={10}
          toolbar={
            <div className="flex gap-2">
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-32 h-9 text-xs bg-white">
                  <SelectValue placeholder="All Roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="customer">Customer</SelectItem>
                  <SelectItem value="vendor">Vendor</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32 h-9 text-xs bg-white">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          }
          actions={(row) => {
            const user = row as unknown as AdminUser;
            return (
              <>
                <button
                  onClick={() => setSelectedUser(user)}
                  className="text-muted-foreground hover:text-brand p-1.5 rounded-md hover:bg-gray-100 transition-colors"
                  title="View Details"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
                <button
                  // onClick={() => toggleStatus(user.id)}
                  className={`p-1.5 rounded-md transition-colors ${user.status === "suspended" ? "text-green-500 hover:bg-green-50" : "text-red-400 hover:bg-red-50"}`}
                  title={user.status === "suspended" ? "Activate" : "Suspend"}
                >
                  {user.status === "suspended" ? (
                    <UserCheck className="w-3.5 h-3.5" />
                  ) : (
                    <UserX className="w-3.5 h-3.5" />
                  )}
                </button>
              </>
            );
          }}
        />
      </div>

      {/* User detail modal */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4 py-1">
              {/* Avatar + name */}
              <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-brand text-white font-bold text-base">
                    {selectedUser.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold text-gray-900">{selectedUser.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {selectedUser.email}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Badge
                      variant={ROLE_BADGE[selectedUser.role]}
                      className="text-[10px] capitalize"
                    >
                      {selectedUser.role}
                    </Badge>
                    <Badge
                      variant={STATUS_BADGE[selectedUser.status]}
                      className="text-[10px] capitalize"
                    >
                      {selectedUser.status}
                    </Badge>
                    <Badge
                      variant={TIER_BADGE[selectedUser.rewardTier]}
                      className="text-[10px] capitalize"
                    >
                      {selectedUser.rewardTier}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Orders", value: selectedUser.orders },
                  {
                    label: "Total Spent",
                    value: formatPrice(selectedUser.totalSpent),
                  },
                  { label: "Reward Pts", value: selectedUser.rewardPoints },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="bg-gray-50 rounded-lg p-3 text-center"
                  >
                    <p className="text-sm font-black text-gray-900">
                      {s.value}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Details */}
              <div className="space-y-2 text-sm">
                {[
                  { label: "Phone", value: selectedUser.phone },
                  {
                    label: "Joined",
                    value: formatDate(selectedUser.createdAt),
                  },
                  {
                    label: "Last Active",
                    value: formatDate(selectedUser.lastActive),
                  },
                ].map((r) => (
                  <div key={r.label} className="flex justify-between">
                    <span className="text-muted-foreground text-xs">
                      {r.label}
                    </span>
                    <span className="text-xs font-medium text-gray-800">
                      {r.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedUser(null)}
            >
              Close
            </Button>
            {selectedUser && (
              <Button
                variant={
                  selectedUser.status === "suspended"
                    ? "success"
                    : "destructive"
                }
                size="sm"
                onClick={() => {
                  // toggleStatus(selectedUser.id);
                  setSelectedUser(null);
                }}
              >
                {selectedUser.status === "suspended"
                  ? "Activate User"
                  : "Suspend User"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

type Column<T> = import("@/components/ui/DataTable").Column<T>;
