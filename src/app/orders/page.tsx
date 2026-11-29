"use client";
import { useCallback, useState } from "react";
import { BanknoteArrowUp, Eye, Plus, RefreshCw, Search } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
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
  DialogDescription,
  DialogFooter,
  Label,
  Separator,
  Input,
  SelectGroup,
  toast,
} from "@/components/ui/index";
import { useAuthStore } from "@/store/authStore";
import { IPaginationMeta } from "@/interfaces";
import { IOrder, OrderListParams } from "@/interfaces/order.interface";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationLink,
  PaginationEllipsis,
  PaginationNext,
} from "@/components/ui/pagination";
import { Field } from "@/components/ui/field";
import { apiFetch } from "@/lib/api";
import { cn, formatDateTime, formatPrice, getPageNumbers } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/hooks/useDebounce";
import {
  ALL_PAYMENT_STATUSES,
  ALL_STATUSES,
  PAYMENT_BADGE,
  STATUS_BADGE,
} from "@/lib/consts";
import { OrderStatus, PaymentStatus } from "@/lib/types";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/shared";
import Link from "next/link";
import { orderApi } from "@/lib/apiService";
import { useFetch } from "@/hooks/useFetch";

const getItemsCount = (items: IOrder["items"]) => {
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  return `${totalQty} item${totalQty !== 1 ? "s" : ""}`;
};

export default function OrdersPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  // State management
  const [params, setParams] = useState<OrderListParams>({
    page: 1,
    limit: 10,
    status: "all",
  });
  const [search, setSearch] = useState<string>("");
  const debouncedSearch = useDebounce(search, 500);
  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>("confirmed");
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);
  const [newPaymentStatus, setNewPaymentStatus] =
    useState<PaymentStatus>("paid");
  const [paymentUpdate, setPaymentUpdate] = useState(false);

  // Fetch products with current params
  const fetchOrders = useCallback(() => {
    return orderApi.list({ ...params, q: debouncedSearch || undefined });
  }, [params, debouncedSearch]);

  const {
    data: result,
    loading,
    error,
    refetch,
  } = useFetch(fetchOrders, [params, debouncedSearch]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const orders: IOrder[] = (result as any)?.data ?? [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const meta: IPaginationMeta = (result as any)?.meta;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const stats = (result as any)?.stats;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const setParam = (k: keyof OrderListParams, v: any) =>
    setParams((p) => ({ ...p, [k]: v, page: 1 }));

  const handlePageChange = (page: number) => {
    if (page < 1 || page > (meta.totalPages || 1)) return;
    setParams((p) => ({ ...p, page: page, limit: params.limit }));
    fetchOrders();
  };
  const handlePrevious = () => {
    if (meta.hasPrevPage) {
      handlePageChange(meta.page - 1);
    }
  };
  const handleNext = () => {
    if (meta.hasNextPage) {
      handlePageChange(meta.page + 1);
    }
  };

  // Update order status
  const updateStatus = async () => {
    if (!selectedOrder) return;
    setUpdatingStatus(true);
    try {
      await apiFetch(`/orders/${selectedOrder._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus, updatedBy: user?.id }),
      });

      toast({
        title: "Success",
        description: `Order status changed to "${newStatus}"`,
        variant: "success",
      });

      setSelectedOrder(null);
      fetchOrders();
    } catch (err) {
      toast({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Update payment status
  const updatePayment = async () => {
    if (!selectedOrder) return;
    setUpdatingStatus(true);
    try {
      await apiFetch(`/orders/${selectedOrder._id}/payment`, {
        method: "PATCH",
        body: JSON.stringify({ paymentStatus: newPaymentStatus }),
      });

      toast({
        title: "Success",
        description: `Payment status changed to ${newPaymentStatus}`,
        variant: "success",
      });

      setSelectedOrder(null);
      setPaymentUpdate(false);
      fetchOrders();
    } catch (err) {
      toast({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <AdminLayout title="Orders">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">All Orders</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {meta?.total || 0} total orders
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={refetch}
              disabled={loading}
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button
              variant="brand"
              size="sm"
              onClick={() => router.push("/orders/new")}
            >
              <Plus className="w-4 h-4" /> Create Order
            </Button>
          </div>
        </div>

        {/* Status summary cards */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {stats?.map((s: any) => (
            <button
              key={s.name}
              onClick={() =>
                setParam(
                  "status",
                  params.status === s.name ? undefined : s.name,
                )
              }
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium capitalize whitespace-nowrap transition-colors shrink-0 ${
                params.status === s.name
                  ? "bg-gray-900 text-white border-gray-900"
                  : "bg-white text-gray-600 hover:border-gray-300"
              }`}
            >
              {s.name}
              <span className="bg-gray-200 text-gray-700 rounded-full px-1.5 py-0.5 text-[10px] font-bold">
                {s.count}
              </span>
            </button>
          ))}
        </div>

        {/* Table Section */}
        <div>
          {/* Search and filters */}
          <div className="flex gap-2 mb-4">
            <div className="relative flex-1 min-w-44">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder="Search by order # or user..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9 bg-white"
              />
              {loading && (
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-brand"></div>
                </div>
              )}
            </div>
            <div>
              <Field orientation="horizontal">
                {/* <FieldLabel className="font-normal text-xs">Show</FieldLabel> */}
                <Select
                  value={params.limit?.toString()}
                  onValueChange={(value) => setParams({ limit: Number(value) })}
                >
                  <SelectTrigger
                    className="w-20 bg-white"
                    id="select-rows-per-page"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="start">
                    <SelectGroup>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="25">25</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <TableSkeleton rows={8} cols={7} />
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : orders.length === 0 ? (
            <EmptyState
              title="No products found"
              description="Try adjusting your filters or add a new product."
              action={
                <Link
                  href="/products/new"
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  + Add Product
                </Link>
              }
            />
          ) : (
            <div className="bg-white rounded-xl border overflow-hidden">
              <div className="overflow-x-auto">
                <Table className="text-xs">
                  <TableHeader className="bg-gray-50/80 uppercase">
                    <TableRow className="hover:bg-transparent border-b">
                      <TableHead>Order #</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders?.map((order, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">
                          {order.orderNumber}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-800">
                              {order.user.name}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {order.user.phone}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>{getItemsCount(order.items)}</TableCell>
                        <TableCell>
                          <span className="font-bold text-brand">
                            {formatPrice(order.grandTotal)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="text-gray-600 py-0.5 mt-0.5 pl-2 font-medium uppercase">
                              {order.paymentMethod}
                            </p>
                            <Badge
                              variant={PAYMENT_BADGE[order.paymentStatus]}
                              className="text-[10px] capitalize"
                            >
                              {order.paymentStatus}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={STATUS_BADGE[order.status]}
                            className="text-[10px] capitalize"
                          >
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatDateTime(order.createdAt)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1 justify-end">
                            <button
                              onClick={() => {
                                setSelectedOrder(order);
                                setNewStatus(order.status);
                                setPaymentUpdate(false);
                              }}
                              className="text-muted-foreground hover:text-brand transition-colors p-1.5 rounded-md hover:bg-gray-100"
                              title="View & Update"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedOrder(order);
                                setNewPaymentStatus(
                                  order.paymentStatus as PaymentStatus,
                                );
                                setPaymentUpdate(true);
                              }}
                              className="text-muted-foreground hover:text-brand transition-colors p-1.5 rounded-md hover:bg-gray-100"
                              title="Update Payment"
                            >
                              <BanknoteArrowUp className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <hr />
              {/* Pagination */}
              {meta && meta.totalPages > 1 && (
                <div className="flex text-sm justify-between text-muted-foreground my-3 px-4">
                  <div className="flex gap-2 py-2 text-xs font-medium">
                    <p>
                      {(meta.page - 1) * meta.limit + 1} -{" "}
                      {Math.min(meta.page * meta.limit, meta.total)} of{" "}
                      {meta.total}
                    </p>
                  </div>
                  <div>
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              handlePrevious();
                            }}
                            className={cn(
                              "text-xs h-8 px-2",
                              !meta.hasPrevPage &&
                                "pointer-events-none opacity-50",
                            )}
                          />
                        </PaginationItem>
                        {getPageNumbers(meta.totalPages, meta.page).map(
                          (page, index) => (
                            <PaginationItem key={index}>
                              {page === "ellipsis" ? (
                                <PaginationEllipsis />
                              ) : (
                                <PaginationLink
                                  href="#"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handlePageChange(page as number);
                                  }}
                                  isActive={page === meta.page}
                                  className="text-xs w-8 h-8"
                                >
                                  {page}
                                </PaginationLink>
                              )}
                            </PaginationItem>
                          ),
                        )}
                        <PaginationItem>
                          <PaginationNext
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              handleNext();
                            }}
                            className={cn(
                              "text-xs h-8 px-2",
                              !meta.hasNextPage &&
                                "pointer-events-none opacity-50",
                            )}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Order detail + status update modal */}
      <Dialog
        open={!!selectedOrder}
        onOpenChange={() => {
          if (!updatingStatus) {
            setSelectedOrder(null);
            setPaymentUpdate(false);
          }
        }}
      >
        <DialogContent className="max-w-md overflow-y-scroll max-h-[95vh] scrollbar-hide">
          <DialogHeader>
            <DialogTitle className="font-mono text-sm">
              {selectedOrder?.orderNumber}
            </DialogTitle>
            <DialogDescription>
              Update order status or view details
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] text-muted-foreground uppercase font-semibold mb-1">
                    User
                  </p>
                  <p className="font-medium text-gray-800 text-xs">
                    {selectedOrder.user.name}
                  </p>
                  <p className="text-muted-foreground text-[11px]">
                    {selectedOrder.user.email}
                  </p>
                  <p className="text-muted-foreground text-[11px]">
                    {selectedOrder.user.phone}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-[10px] text-muted-foreground uppercase font-semibold mb-1">
                    Order Info
                  </p>
                  <p className="text-xs">
                    <span className="text-muted-foreground">Items:</span>{" "}
                    <span className="font-semibold">
                      {getItemsCount(selectedOrder.items)}
                    </span>
                  </p>
                  <p className="text-xs">
                    <span className="text-muted-foreground">Total:</span>{" "}
                    <span className="font-bold text-brand">
                      {formatPrice(selectedOrder.grandTotal)}
                    </span>
                  </p>
                  <p className="text-xs">
                    <span className="text-muted-foreground">Payment:</span>{" "}
                    <span className="font-semibold">
                      {selectedOrder.paymentMethod}
                    </span>
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-[10px] text-muted-foreground uppercase font-semibold mb-1">
                  Delivery Address - {selectedOrder.deliveryAddress.label}
                </p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-700">
                      {selectedOrder.deliveryAddress?.fullName}
                    </p>
                    <p className="text-xs text-gray-700">
                      {selectedOrder.deliveryAddress?.phone}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-700">
                      {selectedOrder.deliveryAddress?.area}
                    </p>
                    <p className="text-xs text-gray-700">
                      {selectedOrder.deliveryAddress?.city}
                    </p>
                    <p className="text-xs text-gray-700">
                      {selectedOrder.deliveryAddress?.district}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-gray-700">
                  {selectedOrder.deliveryAddress?.street || "N/A"}
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-[10px] text-muted-foreground uppercase font-semibold mb-1">
                  Payment Status:{" "}
                  <Badge
                    variant={PAYMENT_BADGE[selectedOrder.paymentStatus]}
                    className="text-[9px] mt-0.5"
                  >
                    {selectedOrder.paymentStatus}
                  </Badge>
                </div>
              </div>

              {/* Order items list */}
              {selectedOrder.items.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">
                      Order Items
                    </p>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {selectedOrder.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs">
                          <span className="text-gray-600">
                            {item.quantity}× {item.name}{" "}
                            {item.variant &&
                              `- ${item.variant?.name} : ${item.variant?.value} `}
                          </span>
                          <span className="font-medium">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <Separator />
              {paymentUpdate ? (
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">
                    Update Payment Status
                  </Label>
                  <Select
                    value={newPaymentStatus}
                    onValueChange={(v) =>
                      setNewPaymentStatus(v as PaymentStatus)
                    }
                    disabled={updatingStatus}
                  >
                    <SelectTrigger className="bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_PAYMENT_STATUSES.map((s) => (
                        <SelectItem
                          key={s}
                          value={s}
                          className="capitalize text-sm"
                        >
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Update Status</Label>
                  <Select
                    value={newStatus}
                    onValueChange={(v) => setNewStatus(v as OrderStatus)}
                    disabled={updatingStatus}
                  >
                    <SelectTrigger className="bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_STATUSES.map((s) => (
                        <SelectItem
                          key={s}
                          value={s}
                          className="capitalize text-sm"
                        >
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedOrder(null);
                setPaymentUpdate(false);
              }}
              disabled={updatingStatus}
            >
              Cancel
            </Button>
            {paymentUpdate ? (
              <Button
                variant="success"
                size="sm"
                onClick={updatePayment}
                disabled={updatingStatus || !selectedOrder}
              >
                {updatingStatus ? "Updating..." : "Update Payment"}
              </Button>
            ) : (
              <Button
                variant="brand"
                size="sm"
                onClick={updateStatus}
                disabled={
                  updatingStatus ||
                  !selectedOrder ||
                  newStatus === selectedOrder?.status
                }
              >
                {updatingStatus ? "Updating..." : "Update Status"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
