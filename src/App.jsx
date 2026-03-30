import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabaseClient";

function statusChip(status) {
  const value = status?.toLowerCase?.() ?? "";
  const base =
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border";
  if (value === "paid") {
    return (
      <span className={`${base} border-emerald-500/40 bg-emerald-500/10 text-emerald-300`}>
        ● Paid
      </span>
    );
  }
  if (value === "overdue") {
    return (
      <span className={`${base} border-rose-500/40 bg-rose-500/10 text-rose-300`}>
        ● Overdue
      </span>
    );
  }
  if (value === "partial") {
    return (
      <span className={`${base} border-amber-500/40 bg-amber-500/10 text-amber-300`}>
        ● Partial
      </span>
    );
  }
  return (
    <span className={`${base} border-slate-500/40 bg-slate-500/10 text-slate-200`}>
      ● Pending
    </span>
  );
}

function toneBorder(tone) {
  if (tone === "positive") return "border-emerald-500/40 bg-emerald-500/5";
  if (tone === "negative") return "border-rose-500/40 bg-rose-500/5";
  return "border-slate-700 bg-slate-900/60";
}

export default function App() {
  const [houses, setHouses] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError("Not logged in.");
        setLoading(false);
        return;
      }

      const [{ data: housesData, error: housesError }, { data: tenantsData, error: tenantsError }] =
        await Promise.all([
          supabase.from("house").select("id, address, city, postal_code, rental_rate, landlord_id").eq("landlord_id", user.id),
          supabase.from("tenants").select(
            "id, full_name, payment_status, rent_amount, is_active, house_id"
          ).eq("landlord_id", user.id)
        ]);

      if (housesError || tenantsError) {
        console.error("Error loading data", housesError || tenantsError);
        setError("Unable to load data from Supabase.");
      } else {
        setHouses(housesData || []);
        setTenants(tenantsData || []);
      }

      setLoading(false);
    }

    loadData();
  }, []);

  const activeTenants = useMemo(
    () => tenants.filter((t) => t.is_active !== false),
    [tenants]
  );

  const tenantsByHouseId = useMemo(() => {
    const map = new Map();
    activeTenants.forEach((t) => {
      if (!t.house_id) return;
      const list = map.get(t.house_id) || [];
      list.push(t);
      map.set(t.house_id, list);
    });
    return map;
  }, [activeTenants]);

  const propertiesWithTenants = useMemo(
    () =>
      houses.map((h) => {
        const list = tenantsByHouseId.get(h.id) || [];
        const mainTenant = list[0] ?? null;
        return {
          id: h.id,
          name: h.address || `House #${h.id}`,
          city: h.city || "",
          rent: mainTenant?.rent_amount ?? h.rental_rate ?? 0,
          tenantName: mainTenant?.full_name ?? (list.length > 1 ? `${list.length} tenants` : "Vacant"),
          paymentStatus: mainTenant?.payment_status ?? (list.length ? "due" : "due"),
          tenants: list
        };
      }),
    [houses, tenantsByHouseId]
  );

  const stats = useMemo(() => {
    const totalProperties = houses.length;
    const vacantCount = houses.filter((h) => !(tenantsByHouseId.get(h.id)?.length)).length;

    const totalRent = activeTenants.reduce(
      (sum, t) => sum + Number(t.rent_amount ?? 0),
      0
    );
    const paidTotal = activeTenants
      .filter((t) => t.payment_status === "paid")
      .reduce((sum, t) => sum + Number(t.rent_amount ?? 0), 0);
    const overdueTenants = activeTenants.filter((t) => t.payment_status === "overdue");
    const overdueTotal = overdueTenants.reduce(
      (sum, t) => sum + Number(t.rent_amount ?? 0),
      0
    );

    const collectedPct = totalRent ? Math.round((paidTotal / totalRent) * 100) : 0;

    return {
      totalProperties,
      vacantCount,
      totalRent,
      paidTotal,
      collectedPct,
      overdueTotal,
      overdueTenantsCount: overdueTenants.length
    };
  }, [houses, tenantsByHouseId, activeTenants]);

  const summaryCards = [
    {
      label: "Total properties",
      value: String(stats.totalProperties),
      sub: `${stats.vacantCount} vacant`,
      tone: "neutral"
    },
    {
      label: "Rent this month",
      value: stats.totalRent
        ? `$${stats.totalRent.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
        : "$0",
      sub: `${stats.collectedPct}% marked paid`,
      tone: "positive"
    },
    {
      label: "Overdue rent",
      value: stats.overdueTotal
        ? `$${stats.overdueTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
        : "$0",
      sub: `${stats.overdueTenantsCount} tenants`,
      tone: stats.overdueTotal ? "negative" : "neutral"
    },
    {
      label: "Vacant / ad-ready",
      value: String(stats.vacantCount),
      sub: "Ideal to post on Kijiji / FB",
      tone: "neutral"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 lg:pl-56 xl:pl-64">
      {/* Top nav */}
      <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-900/40">
              <span className="text-sm font-bold text-white">RM</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-100">Rent Manager</p>
              <p className="text-xs text-slate-400">Landlord dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              className="hidden rounded-full border border-slate-700/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:bg-slate-900/80 sm:inline-flex"
              onClick={() => supabase.auth.signOut()}
            >
              Sign out
            </button>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-2 py-1">
              <span className="ml-1 h-6 w-6 rounded-full bg-gradient-to-br from-slate-500 to-slate-300" />
              <span className="pr-1 text-xs text-slate-200">Jas · Landlord</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        {/* Hero + actions */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="bg-gradient-to-r from-slate-50 via-slate-100 to-slate-300 bg-clip-text text-2xl font-semibold text-transparent sm:text-3xl">
              Track rent, tenants & listings in one place.
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-400">
              See who has paid, what&apos;s overdue, and publish vacant units to Kijiji and
              Facebook Marketplace in a few clicks.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/add-property"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-brand-900/40 transition hover:bg-brand-500"
            >
              <span>+ Add property</span>
            </Link>
            <button className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs font-semibold text-slate-100 hover:border-slate-500 hover:bg-slate-800/80">
              Record rent payment
            </button>
          </div>
        </section>

        {/* Top grid: summary cards + ads quick actions */}
        <section className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.4fr)]">
          {/* Summary cards */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-2">
            {summaryCards.map((card) => (
              <article
                key={card.label}
                className={`group relative overflow-hidden rounded-2xl border p-3 sm:p-4 ${toneBorder(
                  card.tone
                )}`}
              >
                <div className="absolute inset-0 opacity-0 mix-blend-screen transition group-hover:opacity-100">
                  <div className="pointer-events-none absolute -left-10 -top-10 h-20 w-20 rounded-full bg-brand-500/20 blur-2xl" />
                </div>
                <div className="relative flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      {card.label}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-slate-50 sm:text-xl">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Ads quick actions */}
          <aside className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Vacancy & ads
                </p>
                <p className="mt-1 text-sm font-medium text-slate-100">
                  Post a new listing
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                Coming next: auto-sync
              </span>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              Create once and preview how your ad will look on Kijiji and Facebook
              Marketplace before posting.
            </p>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Link
                to="/ads"
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-left text-xs text-slate-100 hover:border-brand-500/70 hover:bg-slate-900"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/20 text-sm font-bold text-orange-300">
                  K
                </div>
                <div>
                  <p className="font-semibold">Kijiji listing</p>
                  <p className="text-[11px] text-slate-400">Suitable for long-term rentals</p>
                </div>
              </Link>

              <button className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-left text-xs text-slate-100 hover:border-brand-500/70 hover:bg-slate-900">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/20 text-sm font-bold text-sky-300">
                  f
                </div>
                <div>
                  <p className="font-semibold">Facebook Marketplace</p>
                  <p className="text-[11px] text-slate-400">Boost visibility in local groups</p>
                </div>
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40 px-3 py-2.5">
              <p className="text-[11px] font-medium text-slate-300">
                Next step: connect platforms
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                When you&apos;re ready, you&apos;ll be able to connect your Kijiji and Facebook
                accounts so ads can sync automatically.
              </p>
            </div>
          </aside>
        </section>

        {/* Properties & rent table */}
        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/80">
          <div className="flex flex-col gap-3 border-b border-slate-800 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-100">Rent overview</p>
              <p className="text-xs text-slate-400">
                Snapshot of upcoming and overdue rent across your portfolio.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select className="h-8 rounded-full border border-slate-700 bg-slate-900/80 px-3 text-xs text-slate-200">
                <option>March 2026</option>
                <option>February 2026</option>
                <option>January 2026</option>
              </select>
              <button className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-100 hover:border-slate-500">
                Export CSV
              </button>
              <Link
                to="/properties"
                className="inline-flex items-center justify-center rounded-full border border-brand-600/60 bg-brand-600/10 px-3 py-1.5 text-xs font-medium text-brand-300 hover:bg-brand-600/20"
              >
                View all properties →
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800 text-sm">
              <thead className="bg-slate-950/80">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Property
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Tenant
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Monthly rent
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Due date
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Status
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-medium uppercase tracking-wide text-slate-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-950/40">
                {loading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-6 text-center text-xs text-slate-400"
                    >
                      Loading your houses and tenants from Supabase...
                    </td>
                  </tr>
                )}
                {!loading && error && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-6 text-center text-xs text-rose-300"
                    >
                      {error}
                    </td>
                  </tr>
                )}
                {!loading &&
                  !error &&
                  propertiesWithTenants.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-900/80">
                    <td className="px-4 py-3 align-top">
                      <div>
                          <p className="text-xs font-medium text-slate-100">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.city}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <p className="text-xs text-slate-100">{p.tenantName}</p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <p className="text-xs text-slate-100">
                        {p.rent
                          ? `$${Number(p.rent).toLocaleString(undefined, {
                              maximumFractionDigits: 0
                            })}`
                          : "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <p className="text-xs text-slate-100">This month</p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      {statusChip(p.paymentStatus)}
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      <div className="inline-flex gap-1">
                        <button className="rounded-full border border-slate-700 bg-slate-900/80 px-2 py-1 text-[11px] text-slate-200 hover:border-slate-500">
                          Log payment
                        </button>
                        <button className="rounded-full border border-slate-800 bg-slate-950/80 px-2 py-1 text-[11px] text-slate-300 hover:border-brand-500/70 hover:text-brand-100">
                          Post ad
                        </button>
                      </div>
                    </td>
                  </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Footer hint */}
        <footer className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-slate-900 pt-4 text-[11px] text-slate-500 sm:flex-row sm:items-center">
          <p>Dashboard view · Data loaded from Supabase.</p>
          <p>
            Next: wire up rent schedules, payment tracking, and real Kijiji / Facebook
            API integrations.
          </p>
        </footer>
      </main>
    </div>
  );
}

