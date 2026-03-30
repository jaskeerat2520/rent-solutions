import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

const PropertyDashboard = () => {
  const navigate = useNavigate();
  const [houses, setHouses] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError("Not logged in.");
        setLoading(false);
        return;
      }

      const [{ data: houseData, error: houseError }, { data: tenantData, error: tenantError }] =
        await Promise.all([
          supabase.from("house").select("id, address, city, postal_code, rental_rate").eq("landlord_id", user.id),
          supabase.from("tenants").select("id, house_id, full_name, payment_status, is_active, rent_amount").eq("landlord_id", user.id)
        ]);

      if (houseError || tenantError) {
        console.error(houseError || tenantError);
        setError("Unable to load properties from Supabase.");
      } else {
        setHouses(houseData || []);
        setTenants(tenantData || []);
      }

      setLoading(false);
    }

    load();
  }, []);

  const tenantsByHouseId = useMemo(() => {
    const map = new Map();
    (tenants || []).forEach((t: any) => {
      if (!t.house_id || t.is_active === false) return;
      const list = map.get(t.house_id) || [];
      list.push(t);
      map.set(t.house_id, list);
    });
    return map;
  }, [tenants]);

  const properties = useMemo(
    () =>
      (houses || []).map((h: any) => {
        const list = tenantsByHouseId.get(h.id) || [];
        const overdueCount = list.filter((t: any) => t.payment_status === "overdue").length;
        const paidCount = list.filter((t: any) => t.payment_status === "paid").length;
        const totalRent = list.reduce(
          (sum: number, t: any) => sum + Number(t.rent_amount ?? 0),
          0
        );
        const isVacant = list.length === 0;
        return {
          id: h.id,
          address: h.address || `House #${h.id}`,
          city: h.city || "",
          postalCode: h.postal_code || "",
          rentalRate: h.rental_rate,
          tenantCount: list.length,
          tenantNames: list.map((t: any) => t.full_name).filter(Boolean),
          overdueCount,
          paidCount,
          totalRent,
          isVacant
        };
      }),
    [houses, tenantsByHouseId]
  );

  const stats = useMemo(() => {
    const total = properties.length;
    const occupied = properties.filter((p) => !p.isVacant).length;
    const vacant = properties.filter((p) => p.isVacant).length;
    const totalRent = properties.reduce((sum, p) => sum + p.totalRent, 0);
    const overdueProps = properties.filter((p) => p.overdueCount > 0).length;
    return { total, occupied, vacant, totalRent, overdueProps };
  }, [properties]);

  const statCards = [
    {
      label: "Total properties",
      value: String(stats.total),
      sub: `${stats.occupied} occupied · ${stats.vacant} vacant`,
      color: "border-slate-700 bg-slate-900/60"
    },
    {
      label: "Occupied",
      value: String(stats.occupied),
      sub: stats.total ? `${Math.round((stats.occupied / stats.total) * 100)}% occupancy rate` : "—",
      color: "border-emerald-500/30 bg-emerald-500/5"
    },
    {
      label: "Monthly rent",
      value: stats.totalRent
        ? `$${stats.totalRent.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
        : "$0",
      sub: "across all active tenants",
      color: "border-slate-700 bg-slate-900/60"
    },
    {
      label: "Overdue payments",
      value: String(stats.overdueProps),
      sub: stats.overdueProps ? `${stats.overdueProps} propert${stats.overdueProps === 1 ? "y" : "ies"} affected` : "All clear",
      color: stats.overdueProps ? "border-rose-500/30 bg-rose-500/5" : "border-emerald-500/30 bg-emerald-500/5"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 lg:pl-56 xl:pl-64">
      <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:py-4">
          <div>
            <p className="text-sm font-semibold text-slate-100">Properties</p>
            <p className="text-xs text-slate-400">All properties in your portfolio</p>
          </div>

          <Link
            to="/add-property"
            className="inline-flex items-center rounded-full bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white shadow-lg shadow-brand-900/40 hover:bg-brand-500"
          >
            + Add property
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-50 sm:text-3xl">
              Properties overview
            </h1>
            <p className="mt-1 max-w-xl text-sm text-slate-400">
              High-level view of each property, occupancy, and monthly rent collected.
            </p>
          </div>
        </section>

        {/* Stat cards */}
        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <article
              key={card.label}
              className={`rounded-2xl border p-4 ${card.color}`}
            >
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                {card.label}
              </p>
              <p className="mt-1 text-xl font-semibold text-slate-50">{card.value}</p>
              <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
            </article>
          ))}
        </section>

        {/* Properties table */}
        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/80">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-slate-100">All properties</p>
              <p className="text-xs text-slate-400">
                {loading ? "Loading…" : `${properties.length} propert${properties.length === 1 ? "y" : "ies"} in portfolio`}
              </p>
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
                    Tenants
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Monthly rent
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Status
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Payments
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-950/40">
                {loading && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-400">
                      Loading properties…
                    </td>
                  </tr>
                )}
                {!loading && error && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-xs text-rose-300">
                      {error}
                    </td>
                  </tr>
                )}
                {!loading && !error && properties.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-400">
                      No properties yet.{" "}
                      <Link to="/add-property" className="text-brand-400 hover:underline">
                        Add your first property
                      </Link>
                    </td>
                  </tr>
                )}
                {!loading &&
                  !error &&
                  properties.map((p: any) => (
                    <tr key={p.id} className="cursor-pointer hover:bg-slate-900/60" onClick={() => navigate(`/properties/${p.id}`)}>
                      <td className="px-4 py-3 align-top">
                        <Link to={`/properties/${p.id}`} className="group">
                          <p className="text-xs font-medium text-slate-100 group-hover:text-brand-300">{p.address}</p>
                          <p className="text-[11px] text-slate-500">
                            {p.city}{p.postalCode ? ` · ${p.postalCode}` : ""}
                          </p>
                        </Link>
                      </td>
                      <td className="px-4 py-3 align-top">
                        {p.isVacant ? (
                          <span className="text-xs text-slate-500">Vacant</span>
                        ) : (
                          <div>
                            <p className="text-xs text-slate-100">
                              {p.tenantCount} {p.tenantCount === 1 ? "tenant" : "tenants"}
                            </p>
                            {p.tenantNames.length > 0 && (
                              <p className="text-[11px] text-slate-500">
                                {p.tenantNames.slice(0, 2).join(", ")}
                                {p.tenantNames.length > 2 ? ` +${p.tenantNames.length - 2}` : ""}
                              </p>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <p className="text-xs text-slate-100">
                          {p.totalRent
                            ? `$${Number(p.totalRent).toLocaleString(undefined, { maximumFractionDigits: 0 })}`
                            : "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3 align-top">
                        {p.isVacant ? (
                          <span className="inline-flex items-center rounded-full border border-slate-600/40 bg-slate-600/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-400">
                            Vacant
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                            Occupied
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-top">
                        {p.isVacant ? (
                          <span className="text-xs text-slate-500">—</span>
                        ) : p.overdueCount > 0 ? (
                          <span className="inline-flex items-center rounded-full border border-rose-500/40 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-medium text-rose-300">
                            ● {p.overdueCount} overdue
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                            ● All paid
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};

export default PropertyDashboard;
