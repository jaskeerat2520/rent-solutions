import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../supabaseClient";

type Period = "quarter" | "year" | "all";

const PERIODS: { value: Period; label: string }[] = [
  { value: "quarter", label: "Last quarter" },
  { value: "year", label: "Last year" },
  { value: "all", label: "All time" },
];

function getPeriodStart(period: Period): Date | null {
  if (period === "all") return null;
  const now = new Date();
  if (period === "quarter") return new Date(now.getFullYear(), now.getMonth() - 3, 1);
  if (period === "year") return new Date(now.getFullYear() - 1, now.getMonth(), 1);
  return null;
}

function statusChip(status: string) {
  const v = status?.toLowerCase?.() ?? "";
  const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium border";
  if (v === "paid")
    return <span className={`${base} border-emerald-500/40 bg-emerald-500/10 text-emerald-300`}>● Paid</span>;
  if (v === "overdue")
    return <span className={`${base} border-rose-500/40 bg-rose-500/10 text-rose-300`}>● Overdue</span>;
  if (v === "partial")
    return <span className={`${base} border-amber-500/40 bg-amber-500/10 text-amber-300`}>● Partial</span>;
  return <span className={`${base} border-slate-600/40 bg-slate-600/10 text-slate-400`}>● Pending</span>;
}

const PropertyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [house, setHouse] = useState<any>(null);
  const [tenants, setTenants] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [utilities, setUtilities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<Period>("year");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);

      const [
        { data: houseData, error: houseError },
        { data: tenantData, error: tenantError },
        { data: paymentData, error: paymentError },
        { data: utilitiesData, error: utilitiesError }
      ] = await Promise.all([
        supabase
          .from("house")
          .select("id, address, city, postal_code, rental_rate")
          .eq("id", id)
          .single(),
        supabase
          .from("tenants")
          .select("id, full_name, payment_status, rent_amount, is_active")
          .eq("house_id", id),
        supabase
          .from("processed_payments")
          .select("id, date, amount, tenant_id, tenants(full_name)")
          .eq("house_id", id)
          .order("date", { ascending: false }),
        supabase
          .from("utilities")
          .select("id, month, date, electricity, water, gas, internet, mortgage_payment")
          .eq("house_id", id)
          .order("month", { ascending: false })
      ]);

      if (houseError) {
        setError("Property not found.");
      } else if (tenantError) {
        setError("Unable to load tenants.");
      } else {
        setHouse(houseData);
        setTenants(tenantData || []);
        setPayments(paymentError ? [] : (paymentData || []));
        setUtilities(utilitiesError ? [] : (utilitiesData || []));
      }

      setLoading(false);
    }

    load();
  }, [id]);

  const activeTenants = tenants.filter((t) => t.is_active !== false);
  const inactiveTenants = tenants.filter((t) => t.is_active === false);

  const totalRent = activeTenants.reduce((sum, t) => sum + Number(t.rent_amount ?? 0), 0);
  const paidRent = activeTenants
    .filter((t) => t.payment_status === "paid")
    .reduce((sum, t) => sum + Number(t.rent_amount ?? 0), 0);
  const overdueCount = activeTenants.filter((t) => t.payment_status === "overdue").length;
  const collectedPct = totalRent ? Math.round((paidRent / totalRent) * 100) : 0;

  const filteredPayments = useMemo(() => {
    const start = getPeriodStart(period);
    if (!start) return payments;
    return payments.filter((p) => p.date && new Date(p.date) >= start);
  }, [payments, period]);

  const filteredUtilities = useMemo(() => {
    const start = getPeriodStart(period);
    if (!start) return utilities;
    return utilities.filter((u) => {
      const d = u.month || u.date;
      return d && new Date(d) >= start;
    });
  }, [utilities, period]);

  const totalRevenue = filteredPayments.reduce((sum, p) => sum + Number(p.amount ?? 0), 0);
  const totalCosts = filteredUtilities.reduce((sum, u) =>
    sum + Number(u.electricity ?? 0) + Number(u.water ?? 0) + Number(u.gas ?? 0) + Number(u.internet ?? 0) + Number(u.mortgage_payment ?? 0), 0
  );
  const totalProfit = totalRevenue - totalCosts;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 lg:pl-56 xl:pl-64 flex items-center justify-center">
        <p className="text-xs text-slate-400">Loading property…</p>
      </div>
    );
  }

  if (error || !house) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 lg:pl-56 xl:pl-64 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xs text-rose-300">{error ?? "Property not found."}</p>
          <Link to="/properties" className="mt-3 inline-block text-xs text-brand-400 hover:underline">
            ← Back to properties
          </Link>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Active tenants",
      value: String(activeTenants.length),
      sub: activeTenants.length === 0 ? "Vacant" : `${activeTenants.length} occupant${activeTenants.length === 1 ? "" : "s"}`,
      color: "border-slate-700 bg-slate-900/60"
    },
    {
      label: "Monthly rent",
      value: totalRent ? `$${totalRent.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : "$0",
      sub: "from active tenants",
      color: "border-slate-700 bg-slate-900/60"
    },
    {
      label: "Collected",
      value: `${collectedPct}%`,
      sub: `$${paidRent.toLocaleString(undefined, { maximumFractionDigits: 0 })} marked paid`,
      color: collectedPct === 100 ? "border-emerald-500/30 bg-emerald-500/5" : "border-slate-700 bg-slate-900/60"
    },
    {
      label: "Overdue",
      value: String(overdueCount),
      sub: overdueCount === 0 ? "All clear" : `${overdueCount} tenant${overdueCount === 1 ? "" : "s"} behind`,
      color: overdueCount > 0 ? "border-rose-500/30 bg-rose-500/5" : "border-emerald-500/30 bg-emerald-500/5"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 lg:pl-56 xl:pl-64">
      <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:py-4">
          <div className="flex items-center gap-3">
            <Link
              to="/properties"
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              ← Properties
            </Link>
            <span className="text-slate-700">/</span>
            <p className="text-sm font-semibold text-slate-100 truncate max-w-xs">{house.address}</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        {/* Property header */}
        <section className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-50 sm:text-3xl">{house.address}</h1>
            <p className="mt-1 text-sm text-slate-400">
              {[house.city, house.postal_code].filter(Boolean).join(" · ")}
            </p>
            {house.rental_rate && (
              <p className="mt-1 text-xs text-slate-500">
                Listed rate: ${Number(house.rental_rate).toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo
              </p>
            )}
          </div>
          {activeTenants.length === 0 && (
            <span className="mt-2 inline-flex items-center self-start rounded-full border border-slate-600/40 bg-slate-600/10 px-3 py-1 text-xs font-medium text-slate-400 sm:mt-0">
              Vacant
            </span>
          )}
        </section>

        {/* Financial summary */}
        <section className="mt-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-100">Financial overview</p>
            <div className="flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900/60 p-0.5">
              {PERIODS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setPeriod(p.value)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    period === p.value
                      ? "bg-slate-700 text-slate-100"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <article className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Total revenue</p>
              <p className="mt-1 text-2xl font-semibold text-emerald-300">
                ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {filteredPayments.length} payment{filteredPayments.length === 1 ? "" : "s"}
              </p>
            </article>
            <article className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Total costs</p>
              <p className="mt-1 text-2xl font-semibold text-rose-300">
                ${totalCosts.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {filteredUtilities.length} utility record{filteredUtilities.length === 1 ? "" : "s"}
              </p>
            </article>
            <article className={`rounded-2xl border p-4 ${totalProfit >= 0 ? "border-emerald-500/30 bg-emerald-500/5" : "border-rose-500/30 bg-rose-500/5"}`}>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Net profit</p>
              <p className={`mt-1 text-2xl font-semibold ${totalProfit >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                {totalProfit < 0 ? "-" : ""}${Math.abs(totalProfit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="mt-1 text-xs text-slate-400">revenue minus costs</p>
            </article>
          </div>
        </section>

        {/* Stat cards */}
        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <article key={card.label} className={`rounded-2xl border p-4 ${card.color}`}>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{card.label}</p>
              <p className="mt-1 text-xl font-semibold text-slate-50">{card.value}</p>
              <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
            </article>
          ))}
        </section>

        {/* Active tenants table */}
        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/80">
          <div className="border-b border-slate-800 px-4 py-3">
            <p className="text-sm font-medium text-slate-100">Active tenants</p>
            <p className="text-xs text-slate-400">
              {activeTenants.length === 0 ? "No active tenants — property is vacant." : `${activeTenants.length} active tenant${activeTenants.length === 1 ? "" : "s"}`}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800 text-sm">
              <thead className="bg-slate-950/80">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Name
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Monthly rent
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Payment status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-950/40">
                {activeTenants.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-xs text-slate-500">
                      No active tenants for this property.
                    </td>
                  </tr>
                ) : (
                  activeTenants.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-900/60">
                      <td className="px-4 py-3">
                        <p className="text-xs font-medium text-slate-100">{t.full_name || "—"}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs text-slate-100">
                          {t.rent_amount
                            ? `$${Number(t.rent_amount).toLocaleString(undefined, { maximumFractionDigits: 0 })}`
                            : "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        {statusChip(t.payment_status)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent payments */}
        <section className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/80">
          <div className="border-b border-slate-800 px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-100">Payments</p>
              <p className="text-xs text-slate-400">
                {filteredPayments.length === 0
                  ? "No payments in this period."
                  : `${filteredPayments.length} payment${filteredPayments.length === 1 ? "" : "s"}`}
              </p>
            </div>
            <span className="text-xs text-slate-500">{PERIODS.find((p) => p.value === period)?.label}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800 text-sm">
              <thead className="bg-slate-950/80">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">Date</th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">Tenant</th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-950/40">
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-xs text-slate-500">
                      No payments recorded for this period.
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-900/60">
                      <td className="px-4 py-3 text-xs text-slate-300">
                        {p.date ? new Date(p.date).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—"}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-100">
                        {p.tenants?.full_name || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-emerald-300">
                        {p.amount != null ? `$${Number(p.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Utilities / costs */}
        <section className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/80">
          <div className="border-b border-slate-800 px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-100">Utility costs</p>
              <p className="text-xs text-slate-400">
                {filteredUtilities.length === 0
                  ? "No utility records in this period."
                  : `${filteredUtilities.length} month${filteredUtilities.length === 1 ? "" : "s"}`}
              </p>
            </div>
            <span className="text-xs text-slate-500">{PERIODS.find((p) => p.value === period)?.label}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800 text-sm">
              <thead className="bg-slate-950/80">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">Month</th>
                  <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wide text-slate-400">Electricity</th>
                  <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wide text-slate-400">Water</th>
                  <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wide text-slate-400">Gas</th>
                  <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wide text-slate-400">Internet</th>
                  <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wide text-slate-400">Mortgage</th>
                  <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wide text-slate-400">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-950/40">
                {filteredUtilities.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-500">
                      No utility records for this period.
                    </td>
                  </tr>
                ) : (
                  filteredUtilities.map((u) => {
                    const total = Number(u.electricity ?? 0) + Number(u.water ?? 0) + Number(u.gas ?? 0) + Number(u.internet ?? 0) + Number(u.mortgage_payment ?? 0);
                    const fmt = (v: any) => v ? `$${Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—";
                    const label = u.month || u.date;
                    return (
                      <tr key={u.id} className="hover:bg-slate-900/60">
                        <td className="px-4 py-3 text-xs text-slate-300">
                          {label ? new Date(label).toLocaleDateString(undefined, { year: "numeric", month: "short" }) : "—"}
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-slate-300">{fmt(u.electricity)}</td>
                        <td className="px-4 py-3 text-right text-xs text-slate-300">{fmt(u.water)}</td>
                        <td className="px-4 py-3 text-right text-xs text-slate-300">{fmt(u.gas)}</td>
                        <td className="px-4 py-3 text-right text-xs text-slate-300">{fmt(u.internet)}</td>
                        <td className="px-4 py-3 text-right text-xs text-slate-300">{fmt(u.mortgage_payment)}</td>
                        <td className="px-4 py-3 text-right text-xs font-medium text-rose-300">
                          ${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Inactive/past tenants */}
        {inactiveTenants.length > 0 && (
          <section className="mt-4 rounded-2xl border border-slate-800/60 bg-slate-950/60">
            <div className="border-b border-slate-800/60 px-4 py-3">
              <p className="text-sm font-medium text-slate-400">Past tenants</p>
              <p className="text-xs text-slate-500">{inactiveTenants.length} inactive record{inactiveTenants.length === 1 ? "" : "s"}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-800/40 text-sm">
                <thead className="bg-slate-950/60">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500">Name</th>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500">Rent</th>
                    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500">Last status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {inactiveTenants.map((t) => (
                    <tr key={t.id} className="opacity-60">
                      <td className="px-4 py-3 text-xs text-slate-400">{t.full_name || "—"}</td>
                      <td className="px-4 py-3 text-xs text-slate-400">
                        {t.rent_amount ? `$${Number(t.rent_amount).toLocaleString(undefined, { maximumFractionDigits: 0 })}` : "—"}
                      </td>
                      <td className="px-4 py-3">{statusChip(t.payment_status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default PropertyDetail;
