import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { homeSchema } from "@/lib/schema";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const stats = [
  { label: "Active orders", value: "128", delta: "+4.2%", up: true },
  { label: "Open tickets", value: "9", delta: "-12.5%", up: false },
  { label: "Revenue (30d)", value: "₦4,208,600", delta: "+8.1%", up: true },
  { label: "Avg. response time", value: "1h 42m", delta: "-6.3%", up: false }
];

const activity = [
  { id: "ORD-2291", customer: "Adaeze Okoye", status: "Fulfilled", amount: "₦45,000" },
  { id: "ORD-2290", customer: "Tunde Bakare", status: "Processing", amount: "₦18,500" },
  { id: "ORD-2289", customer: "Ifeoma Nwosu", status: "Fulfilled", amount: "₦92,300" },
  { id: "ORD-2288", customer: "Chidi Obi", status: "Pending", amount: "₦6,750" },
  { id: "ORD-2287", customer: "Blessing Eze", status: "Fulfilled", amount: "₦31,200" }
];

const statusStyles: Record<string, string> = {
  Fulfilled: "text-accent",
  Processing: "text-foreground",
  Pending: "text-muted-foreground"
};

export default function Home() {
  return (
    <main className="flex-1 px-6 py-8">
      <JsonLd data={homeSchema()} />
      <h1 className="text-lg font-semibold">Overview</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        A snapshot of the numbers that matter this month.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, delta, up }) => (
          <Card key={label} className="bg-secondary/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-normal text-muted-foreground">
                {label}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="font-mono text-2xl tabular-nums">{value}</div>
              <div
                className={`mt-1 flex items-center gap-1 text-xs ${
                  up ? "text-accent" : "text-muted-foreground"
                }`}
              >
                {up ? (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5" />
                )}
                <span className="font-mono tabular-nums">{delta}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-6 bg-secondary/40">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Recent orders</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="pb-2 font-normal">Order</th>
                <th className="pb-2 font-normal">Customer</th>
                <th className="pb-2 font-normal">Status</th>
                <th className="pb-2 text-right font-normal">Amount</th>
              </tr>
            </thead>
            <tbody>
              {activity.map((row) => (
                <tr key={row.id} className="border-b border-border/60 last:border-0">
                  <td className="py-2.5 font-mono text-xs text-muted-foreground">{row.id}</td>
                  <td className="py-2.5">{row.customer}</td>
                  <td className={`py-2.5 ${statusStyles[row.status]}`}>{row.status}</td>
                  <td className="py-2.5 text-right font-mono tabular-nums">{row.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <FaqSection />
    </main>
  );
}
