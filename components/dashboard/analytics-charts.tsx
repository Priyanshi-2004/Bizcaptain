"use client";

import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format, subDays, eachDayOfInterval } from "date-fns";
import type { Order, Enquiry } from "@/types/database";

const COLORS = ["#1264D8","#168BFF","#0F766E","#9F1239","#7C3AED","#B45309"];

export function AnalyticsCharts({ orders, enquiries }: { orders: Order[]; enquiries: Enquiry[] }) {
  const last30 = useMemo(() => {
    const days = eachDayOfInterval({ start: subDays(new Date(), 29), end: new Date() });
    return days.map((day) => {
      const label = format(day, "dd MMM");
      const dayStr = format(day, "yyyy-MM-dd");
      const dayOrders = orders.filter(o => o.order_date.startsWith(dayStr) && o.status !== "cancelled");
      const revenue = dayOrders.reduce((s, o) => s + (o.total_amount ?? 0), 0);
      const dayEnquiries = enquiries.filter(e => e.created_at.startsWith(dayStr)).length;
      return { label, revenue, enquiries: dayEnquiries, orders: dayOrders.length };
    });
  }, [orders, enquiries]);

  const enquiryByStatus = useMemo(() => {
    const map: Record<string, number> = {};
    enquiries.forEach(e => { map[e.status] = (map[e.status] ?? 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [enquiries]);

  const orderByStatus = useMemo(() => {
    const map: Record<string, number> = {};
    orders.forEach(o => { map[o.status] = (map[o.status] ?? 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [orders]);

  if (orders.length === 0 && enquiries.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-100 p-10 text-center shadow-sm">
        <p className="text-muted-foreground text-sm">No data yet. Analytics will appear once you have orders and enquiries.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Revenue chart */}
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Revenue — last 30 days</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={last30} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false}
                tickFormatter={(v, i) => i % 5 === 0 ? v : ""} />
              <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => [`₹${v.toLocaleString("en-IN")}`, "Revenue"]} />
              <Bar dataKey="revenue" fill="#1264D8" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Enquiries chart */}
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Enquiries — last 30 days</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={last30} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false}
                tickFormatter={(v, i) => i % 5 === 0 ? v : ""} />
              <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="enquiries" fill="#168BFF" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 sm:grid-cols-2">
        {/* Enquiry by status */}
        {enquiryByStatus.length > 0 && (
          <Card className="border-0 shadow-sm">
            <CardHeader><CardTitle className="text-base">Enquiries by status</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={enquiryByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                    {enquiryByStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Orders by status */}
        {orderByStatus.length > 0 && (
          <Card className="border-0 shadow-sm">
            <CardHeader><CardTitle className="text-base">Orders by status</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={orderByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                    {orderByStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
