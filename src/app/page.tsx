"use client";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Users,
  Package,
  DollarSign,
  Clock,
  AlertTriangle,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { AdminLayout } from "@/components/layout/AdminLayout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Badge,
  Button,
} from "@/components/ui/index";
import {
  dashboardStats,
  revenueData,
  categoryRevenue,
  weeklyOrders,
  adminOrders,
} from "@/data/mock";
import {
  formatPrice,
  formatNumber,
  pctChange,
  formatDateTime,
} from "@/lib/utils";

const STATUS_BADGE: Record<
  string,
  "success" | "info" | "warning" | "purple" | "destructive" | "secondary"
> = {
  delivered: "success",
  shipped: "info",
  confirmed: "info",
  processing: "purple",
  pending: "warning",
  cancelled: "destructive",
};

function StatCard({
  icon: Icon,
  label,
  value,
  prev,
  isCurrency = false,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  prev: number;
  isCurrency?: boolean;
  color: string;
}) {
  const pct = pctChange(value, prev);
  const up = pct >= 0;
  const display = isCurrency
    ? formatPrice(value)
    : value >= 1000
      ? formatNumber(value)
      : value.toLocaleString();
  return (
    <Card className="bg-white">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
              {label}
            </p>
            <p className="text-2xl font-black text-gray-900 mt-1">{display}</p>
          </div>
          <div
            className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center shrink-0`}
          >
            <Icon className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-gray-100">
          {up ? (
            <TrendingUp className="w-3.5 h-3.5 text-green-500" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5 text-red-400" />
          )}
          <span
            className={`text-xs font-semibold ${up ? "text-green-600" : "text-red-500"}`}
          >
            {up ? "+" : ""}
            {pct}%
          </span>
          <span className="text-xs text-muted-foreground">vs last month</span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const {
    revenue,
    orders,
    customers,
    products,
    pendingOrders,
    lowStockItems,
    newUsersToday,
    revenueToday,
  } = dashboardStats;
  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-5">
        {/* Alert banners */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <Clock className="w-4 h-4 text-amber-500 shrink-0" />
            <p className="text-sm text-amber-800 flex-1">
              <span className="font-semibold">{pendingOrders} orders</span>{" "}
              awaiting confirmation
            </p>
            <Link href="/orders?status=pending">
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs shrink-0"
              >
                Review
              </Button>
            </Link>
          </div>
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <p className="text-sm text-red-700 flex-1">
              <span className="font-semibold">{lowStockItems} products</span>{" "}
              running low on stock
            </p>
            <Link href="/products?filter=low-stock">
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs shrink-0"
              >
                View
              </Button>
            </Link>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={DollarSign}
            label="Monthly Revenue"
            value={revenue.value}
            prev={revenue.prev}
            isCurrency
            color="bg-brand/10 text-brand"
          />
          <StatCard
            icon={ShoppingCart}
            label="Total Orders"
            value={orders.value}
            prev={orders.prev}
            color="bg-blue-50 text-blue-500"
          />
          <StatCard
            icon={Users}
            label="Customers"
            value={customers.value}
            prev={customers.prev}
            color="bg-green-50 text-green-500"
          />
          <StatCard
            icon={Package}
            label="Products"
            value={products.value}
            prev={products.prev}
            color="bg-purple-50 text-purple-500"
          />
        </div>

        {/* Quick metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              label: "Revenue Today",
              value: formatPrice(revenueToday),
              emoji: "💰",
              bg: "bg-green-50",
            },
            {
              label: "New Customers",
              value: `+${newUsersToday}`,
              emoji: "👥",
              bg: "bg-blue-50",
            },
            {
              label: "Pending Orders",
              value: pendingOrders,
              emoji: "⏳",
              bg: "bg-amber-50",
            },
            {
              label: "Low Stock",
              value: lowStockItems,
              emoji: "⚠️",
              bg: "bg-red-50",
            },
          ].map((m) => (
            <div
              key={m.label}
              className={`${m.bg} rounded-xl border border-gray-100 px-4 py-3 flex items-center gap-3`}
            >
              <span className="text-xl">{m.emoji}</span>
              <div>
                <p className="text-[11px] text-muted-foreground font-medium">
                  {m.label}
                </p>
                <p className="text-sm font-bold text-gray-800">{m.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid lg:grid-cols-3 gap-5">
          {/* Revenue trend */}
          <Card className="lg:col-span-2 bg-white">
            <CardHeader>
              <CardTitle className="text-sm">Revenue Trend</CardTitle>
              <CardDescription>Last 6 months</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart
                  data={revenueData}
                  margin={{ top: 5, right: 5, bottom: 0, left: 0 }}
                >
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="#e8212a"
                        stopOpacity={0.12}
                      />
                      <stop offset="95%" stopColor="#e8212a" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}K`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(v: number) => [
                      `৳${v.toLocaleString()}`,
                      "Revenue",
                    ]}
                    contentStyle={{
                      borderRadius: 8,
                      border: "1px solid #e2e8f0",
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#e8212a"
                    strokeWidth={2}
                    fill="url(#grad)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Category split */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-sm">Revenue by Category</CardTitle>
              <CardDescription>This month</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={categoryRevenue}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    outerRadius={65}
                    strokeWidth={2}
                    stroke="#fff"
                  >
                    {categoryRevenue.map((e, i) => (
                      <Cell key={i} fill={e.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: number) => `৳${v.toLocaleString()}`}
                    contentStyle={{
                      borderRadius: 8,
                      border: "1px solid #e2e8f0",
                      fontSize: 11,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {categoryRevenue.map((c) => (
                  <div
                    key={c.name}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-1.5">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ background: c.color }}
                      />
                      <span className="text-muted-foreground">{c.name}</span>
                    </div>
                    <span className="font-semibold text-gray-700">
                      ৳{(c.value / 1000).toFixed(0)}K
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Weekly orders bar */}
        <Card className="bg-white">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm">Orders This Week</CardTitle>
              <CardDescription>Daily breakdown</CardDescription>
            </div>
            <Link href="/orders">
              <Button variant="outline" size="sm" className="text-xs">
                All Orders
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart
                data={weeklyOrders}
                margin={{ top: 0, right: 0, bottom: 0, left: -20 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f1f5f9"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid #e2e8f0",
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="orders"
                  fill="#e8212a"
                  radius={[3, 3, 0, 0]}
                  opacity={0.85}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent orders */}
        <Card className="bg-white">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm">Recent Orders</CardTitle>
              <CardDescription>Latest 5 orders</CardDescription>
            </div>
            <Link href="/orders">
              <Button variant="outline" size="sm" className="text-xs">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-gray-50/50">
                    {[
                      "Order #",
                      "Customer",
                      "Total",
                      "Payment",
                      "Status",
                      "Date",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {adminOrders.slice(0, 5).map((o) => (
                    <tr
                      key={o.id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-700">
                        {o.orderNumber.slice(-8)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-medium text-gray-800">
                          {o.customer.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {o.customer.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-brand">
                        {formatPrice(o.total)}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {o.paymentMethod}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={STATUS_BADGE[o.status] ?? "secondary"}
                          className="text-[10px]"
                        >
                          {o.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {formatDateTime(o.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
