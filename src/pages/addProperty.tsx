import React from "react";
import { Link } from "react-router-dom";

const AddProperty = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900">
      <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-900/40">
              <span className="text-sm font-bold text-white">RM</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-100">Rent Manager</p>
              <p className="text-xs text-slate-400">Add property</p>
            </div>
          </div>

          <Link
            to="/"
            className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-100 hover:border-slate-500"
          >
            Back to dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
        <h1 className="text-xl font-semibold text-slate-50">Add a new property</h1>
        <p className="mt-2 text-sm text-slate-400">
          Capture the basics for a new house. Later we can hook this up to Supabase to save
          directly into your `house` table.
        </p>

        <form className="mt-6 space-y-4 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300">
                Address
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  placeholder="15 Queen St · Unit 3B"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                City
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  placeholder="Toronto"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Postal code
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  placeholder="M5V 2X1"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Property type
                <select className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none">
                  <option>Apartment</option>
                  <option>Condo</option>
                  <option>House</option>
                  <option>Basement</option>
                  <option>Other</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-slate-300">
                Bedrooms
                <input
                  type="number"
                  min={0}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  placeholder="3"
                />
              </label>
              <label className="block text-xs font-medium text-slate-300">
                Bathrooms
                <input
                  type="number"
                  min={0}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  placeholder="2"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Monthly rent
                <div className="mt-1.5 flex rounded-xl border border-slate-700 bg-slate-900/70 text-sm text-slate-100 focus-within:border-brand-500">
                  <span className="flex items-center px-3 text-slate-500">$</span>
                  <input
                    type="number"
                    min={0}
                    className="w-full bg-transparent px-1 py-2 outline-none"
                    placeholder="2300"
                  />
                </div>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <p className="text-[11px] text-slate-500">
              This is UI only for now. Next step is saving to Supabase.
            </p>
            <div className="flex gap-2">
              <Link
                to="/"
                className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900/80 px-4 py-1.5 text-xs font-medium text-slate-100 hover:border-slate-500"
              >
                Cancel
              </Link>
              <button
                type="button"
                className="inline-flex items-center rounded-full bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white shadow-lg shadow-brand-900/40 transition hover:bg-brand-500"
              >
                Save property
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};

export default AddProperty;