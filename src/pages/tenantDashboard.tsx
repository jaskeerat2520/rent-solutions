import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";

const EMPTY_FORM = {
  full_name: "",
  email: "",
  phone_number: "",
  house_id: "",
  rent_amount: "",
  deposit_amount: "",
  start_date: "",
  end_date: "",
  payment_status: "due",
};

const TenantDashboard = () => {
  const [tenants, setTenants] = useState([]);
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedHouseId, setSelectedHouseId] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("Not logged in.");
      setLoading(false);
      return;
    }

    const [{ data: tenantData, error: tenantError }, { data: houseData, error: houseError }] =
      await Promise.all([
        supabase
          .from("tenants")
          .select(
            "id, full_name, email, phone_number, payment_status, rent_amount, is_active, house_id, start_date, end_date, house:house (id, address, city)"
          )
          .eq("landlord_id", user.id),
        supabase.from("house").select("id, address, city").eq("landlord_id", user.id)
      ]);

    if (tenantError || houseError) {
      console.error(tenantError || houseError);
      setError("Unable to load tenants from Supabase.");
    } else {
      setTenants(tenantData || []);
      setHouses(houseData || []);
    }

    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const houseOptions = useMemo(
    () =>
      [{ id: "all", label: "All properties" }].concat(
        houses.map((h) => ({
          id: String(h.id),
          label: `${h.address || "House"}${h.city ? ` · ${h.city}` : ""}`
        }))
      ),
    [houses]
  );

  const filteredTenants = useMemo(() => {
    return tenants
      .filter((t) => t.is_active !== false)
      .filter((t) =>
        selectedHouseId === "all" ? true : String(t.house_id) === String(selectedHouseId)
      )
      .sort((a, b) => a.full_name.localeCompare(b.full_name));
  }, [tenants, selectedHouseId]);

  const totalRent = filteredTenants.reduce(
    (sum, t) => sum + Number(t.rent_amount ?? 0),
    0
  );

  function openModal() {
    setForm(EMPTY_FORM);
    setSaveError(null);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setSaveError(null);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setSaveError("Not logged in.");
      setSaving(false);
      return;
    }

    if (!form.full_name.trim()) {
      setSaveError("Full name is required.");
      setSaving(false);
      return;
    }

    const payload: any = {
      full_name: form.full_name.trim(),
      email: form.email.trim() || null,
      phone_number: form.phone_number.trim() || null,
      house_id: form.house_id ? Number(form.house_id) : null,
      rent_amount: form.rent_amount ? Number(form.rent_amount) : null,
      deposit_amount: form.deposit_amount ? Number(form.deposit_amount) : null,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      payment_status: form.payment_status,
      landlord_id: user.id,
      is_active: true,
    };

    const { error: insertError } = await supabase.from("tenants").insert(payload);

    if (insertError) {
      setSaveError(insertError.message);
      setSaving(false);
      return;
    }

    setSaving(false);
    closeModal();
    load();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 lg:pl-56 xl:pl-64">
      <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-900/40">
              <span className="text-sm font-bold text-white">RM</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-100">Rent Manager</p>
              <p className="text-xs text-slate-400">Tenants overview</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={openModal}
              className="inline-flex items-center rounded-full bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white shadow-lg shadow-brand-900/40 hover:bg-brand-500"
            >
              + Add tenant
            </button>
            <Link
              to="/"
              className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-100 hover:border-slate-500"
            >
              Back to dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-50 sm:text-3xl">
              Tenants across your properties
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-400">
              See all active tenants, their rent, payment status, and which property they belong to.
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center">
            <select
              className="h-9 rounded-full border border-slate-700 bg-slate-900/80 px-3 text-xs text-slate-200"
              value={selectedHouseId}
              onChange={(e) => setSelectedHouseId(e.target.value)}
            >
              {houseOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <div className="text-[11px] text-slate-400">
              {filteredTenants.length} tenants · Total rent{" "}
              <span className="text-slate-200">
                $
                {totalRent.toLocaleString(undefined, {
                  maximumFractionDigits: 0
                })}
              </span>
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/80">
          <div className="border-b border-slate-800 px-4 py-3">
            <p className="text-sm font-medium text-slate-100">Tenants</p>
            <p className="text-xs text-slate-400">
              Filter by property to focus on one building or unit at a time.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800 text-sm">
              <thead className="bg-slate-950/80">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Tenant
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Property
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Contact
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Rent
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-950/40">
                {loading && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-6 text-center text-xs text-slate-400"
                    >
                      Loading tenants from Supabase...
                    </td>
                  </tr>
                )}
                {!loading && error && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-6 text-center text-xs text-rose-300"
                    >
                      {error}
                    </td>
                  </tr>
                )}
                {!loading && !error && filteredTenants.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-400">
                      No active tenants.{" "}
                      <button onClick={openModal} className="text-brand-400 hover:underline">
                        Add your first tenant
                      </button>
                    </td>
                  </tr>
                )}
                {!loading &&
                  !error &&
                  filteredTenants.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-900/80">
                      <td className="px-4 py-3 align-top">
                        <p className="text-xs font-medium text-slate-100">
                          {t.full_name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Lease{" "}
                          {t.start_date
                            ? new Date(t.start_date).toLocaleDateString()
                            : "—"}{" "}
                          –{" "}
                          {t.end_date
                            ? new Date(t.end_date).toLocaleDateString()
                            : "ongoing"}
                        </p>
                      </td>
                      <td className="px-4 py-3 align-top">
                        <p className="text-xs text-slate-100">
                          {t.house?.address || "Unassigned"}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {t.house?.city || ""}
                        </p>
                      </td>
                      <td className="px-4 py-3 align-top">
                        <p className="text-xs text-slate-100">{t.email}</p>
                        <p className="text-[11px] text-slate-500">
                          {t.phone_number || "No phone"}
                        </p>
                      </td>
                      <td className="px-4 py-3 align-top">
                        <p className="text-xs text-slate-100">
                          {t.rent_amount
                            ? `$${Number(t.rent_amount).toLocaleString(undefined, {
                                maximumFractionDigits: 0
                              })}`
                            : "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3 align-top">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${
                            t.payment_status === "paid"
                              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                              : t.payment_status === "overdue"
                              ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
                              : "border-amber-500/40 bg-amber-500/10 text-amber-300"
                          }`}
                        >
                          ● {t.payment_status || "due"}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Add Tenant Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-slate-100">Add tenant</p>
                <p className="text-xs text-slate-400">Fill in the details below to create a new tenant record.</p>
              </div>
              <button
                onClick={closeModal}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Full name <span className="text-rose-400">*</span>
                  <input
                    type="text"
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    required
                    placeholder="Jane Doe"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  />
                </label>
              </div>

              {/* Email + Phone */}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-slate-300">
                  Email
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="jane@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-300">
                  Phone
                  <input
                    type="tel"
                    name="phone_number"
                    value={form.phone_number}
                    onChange={handleChange}
                    placeholder="905-555-0100"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  />
                </label>
              </div>

              {/* Property */}
              <label className="block text-xs font-medium text-slate-300">
                Property
                <select
                  name="house_id"
                  value={form.house_id}
                  onChange={handleChange}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                >
                  <option value="">— Unassigned —</option>
                  {houses.map((h: any) => (
                    <option key={h.id} value={h.id}>
                      {h.address}{h.city ? ` · ${h.city}` : ""}
                    </option>
                  ))}
                </select>
              </label>

              {/* Rent + Deposit */}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-slate-300">
                  Monthly rent ($)
                  <input
                    type="number"
                    name="rent_amount"
                    value={form.rent_amount}
                    onChange={handleChange}
                    min={0}
                    placeholder="1800"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-300">
                  Deposit ($)
                  <input
                    type="number"
                    name="deposit_amount"
                    value={form.deposit_amount}
                    onChange={handleChange}
                    min={0}
                    placeholder="1800"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  />
                </label>
              </div>

              {/* Lease dates */}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-slate-300">
                  Lease start
                  <input
                    type="date"
                    name="start_date"
                    value={form.start_date}
                    onChange={handleChange}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-300">
                  Lease end
                  <input
                    type="date"
                    name="end_date"
                    value={form.end_date}
                    onChange={handleChange}
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                  />
                </label>
              </div>

              {/* Payment status */}
              <label className="block text-xs font-medium text-slate-300">
                Payment status
                <select
                  name="payment_status"
                  value={form.payment_status}
                  onChange={handleChange}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                >
                  <option value="due">Due</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                  <option value="partial">Partial</option>
                </select>
              </label>

              {saveError && (
                <p className="text-[11px] text-rose-400">{saveError}</p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900/80 px-4 py-1.5 text-xs font-medium text-slate-100 hover:border-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center rounded-full bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white shadow-lg shadow-brand-900/40 hover:bg-brand-500 disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save tenant"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TenantDashboard;
