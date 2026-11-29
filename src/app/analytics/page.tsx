"use client";
import { AdminLayout } from "@/components/layout/AdminLayout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/index";
import { revenueData, categoryRevenue } from "@/data/mock";
import { formatPrice } from "@/lib/utils";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const conversionData = [
  { month: "Oct", visits: 12400, addedToCart: 3100, purchases: 142 },
  { month: "Nov", visits: 14200, addedToCart: 3800, purchases: 168 },
  { month: "Dec", visits: 18900, addedToCart: 5200, purchases: 221 },
  { month: "Jan", visits: 16100, addedToCart: 4600, purchases: 198 },
  { month: "Feb", visits: 19400, addedToCart: 5800, purchases: 234 },
  { month: "Mar", visits: 22100, addedToCart: 6900, purchases: 267 },
];

const topProducts = [
  { name: "A4 Copy Paper", revenue: 87400, units: 1240 },
  { name: "Wireless Mouse", revenue: 54200, units: 445 },
  { name: "Hand Sanitizer", revenue: 48600, units: 670 },
  { name: "Laptop Stand", revenue: 36800, units: 156 },
  { name: "Stapler HD", revenue: 28100, units: 320 },
];

export default function AnalyticsPage() {
  return (
    <AdminLayout title="Analytics">
      <div className="space-y-5">
        {/* KPI row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Avg Order Value",
              value: "৳1,918",
              sub: "+8% vs last month",
              pos: true,
            },
            {
              label: "Conversion Rate",
              value: "1.21%",
              sub: "+0.12% vs last month",
              pos: true,
            },
            {
              label: "Cart Abandonment",
              value: "68.4%",
              sub: "-2.1% vs last month",
              pos: true,
            },
            {
              label: "Repeat Customers",
              value: "34.2%",
              sub: "+5% vs last month",
              pos: true,
            },
          ].map((k) => (
            <Card key={k.label} className="bg-white">
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground font-medium">
                  {k.label}
                </p>
                <p className="text-2xl font-black text-gray-900 mt-1">
                  {k.value}
                </p>
                <p
                  className={`text-xs mt-2 font-medium ${k.pos ? "text-green-600" : "text-red-500"}`}
                >
                  {k.sub}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Revenue + Orders multi-line */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-sm">Revenue vs Orders</CardTitle>
            <CardDescription>6-month comparison</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart
                data={revenueData}
                margin={{ top: 5, right: 10, bottom: 0, left: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="rev"
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}K`}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="ord"
                  orientation="right"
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
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  yAxisId="rev"
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue (৳)"
                  stroke="#e8212a"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  yAxisId="ord"
                  type="monotone"
                  dataKey="orders"
                  name="Orders"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  strokeDasharray="4 2"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-5">
          {/* Conversion funnel */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-sm">Conversion Funnel</CardTitle>
              <CardDescription>Visits → Cart → Purchase</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={conversionData}
                  margin={{ top: 5, right: 5, bottom: 0, left: -15 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="month"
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
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="visits"
                    name="Visits"
                    fill="#e2e8f0"
                    radius={[2, 2, 0, 0]}
                  />
                  <Bar
                    dataKey="addedToCart"
                    name="Added to Cart"
                    fill="#93c5fd"
                    radius={[2, 2, 0, 0]}
                  />
                  <Bar
                    dataKey="purchases"
                    name="Purchases"
                    fill="#e8212a"
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Category revenue pie */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-sm">Revenue by Category</CardTitle>
              <CardDescription>March 2026</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row items-center gap-4">
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie
                    data={categoryRevenue}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={80}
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
              <div className="flex-1 space-y-2">
                {categoryRevenue.map((c) => {
                  const total = categoryRevenue.reduce(
                    (s, x) => s + x.value,
                    0,
                  );
                  const pct = Math.round((c.value / total) * 100);
                  return (
                    <div key={c.name} className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: c.color }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between text-xs mb-0.5">
                          <span className="text-muted-foreground truncate">
                            {c.name}
                          </span>
                          <span className="font-semibold text-gray-700 ml-1">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-1 rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, background: c.color }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top products table */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-sm">Top Products by Revenue</CardTitle>
            <CardDescription>March 2026</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50/50">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Product
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Revenue
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Units Sold
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Share
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {topProducts.map((p, i) => {
                  const maxRev = topProducts[0].revenue;
                  return (
                    <tr
                      key={p.name}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded bg-muted text-[10px] font-bold flex items-center justify-center text-muted-foreground shrink-0">
                            #{i + 1}
                          </span>
                          <span className="text-sm text-gray-800 font-medium">
                            {p.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right text-sm font-bold text-brand">
                        {formatPrice(p.revenue)}
                      </td>
                      <td className="px-5 py-3 text-right text-sm text-gray-600">
                        {p.units.toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-16 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-brand"
                              style={{
                                width: `${(p.revenue / maxRev) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground w-8 text-right">
                            {Math.round((p.revenue / maxRev) * 100)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
