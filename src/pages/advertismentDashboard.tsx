import React, { useState } from "react";
import { Link } from "react-router-dom";

const kijijiBaseUrl = "https://www.kijiji.ca";

const AdvertismentDashboard = () => {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [utilitiesIncluded, setUtilitiesIncluded] = useState(false);
  const [parking, setParking] = useState("");
  const [pets, setPets] = useState("");
  const [availableFrom, setAvailableFrom] = useState("");
  const [description, setDescription] = useState("");
  const [copied, setCopied] = useState(false);

  const adPreview = `🏠 ${title || "New rental available"}

Rent: $${price || "____"}/month
Location: ${address || "Address"}${city ? `, ${city}` : ""}

Details:
${description || "Describe bedrooms, bathrooms, included utilities, nearby transit, and any house rules."}

Please reply through Kijiji to schedule a viewing.`;

  const handleGenerateDescription = () => {
    const lines: string[] = [];

    if (bedrooms || bathrooms) {
      lines.push(
        `${bedrooms || "X"} bedroom${bedrooms === "1" ? "" : "s"} · ${
          bathrooms || "X"
        } bathroom${bathrooms === "1" ? "" : "s"} rental.`
      );
    }

    if (utilitiesIncluded) {
      lines.push("Utilities included in the rent.");
    }

    if (parking) {
      lines.push(`Parking: ${parking}.`);
    }

    if (pets) {
      lines.push(`Pets: ${pets}.`);
    }

    if (availableFrom) {
      lines.push(`Available from ${availableFrom}.`);
    }

    lines.push(
      "Close to transit, shops, and amenities. Ideal for respectful, long-term tenants."
    );

    setDescription(lines.join(" "));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(adPreview);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error("Failed to copy", e);
    }
  };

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
              <p className="text-xs text-slate-400">Advertisements · Kijiji focus</p>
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

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8 space-y-6">
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-50 sm:text-3xl">
              Get your rental ready for Kijiji.
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-400">
              Fill out the ad details once, copy the content, then paste it directly into Kijiji.
              This gives you a fast, consistent posting workflow.
            </p>
          </div>
          <div className="flex gap-2">
            <a
              href={kijijiBaseUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-full bg-orange-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-orange-900/40 hover:bg-orange-400"
            >
              Open Kijiji
            </a>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.4fr)]">
          <form className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 sm:p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Kijiji ad details
              </p>
              <p className="mt-1 text-xs text-slate-500">
                These fields mirror what Kijiji asks for: title, price, location, and description.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Title
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  placeholder="2 bedroom apartment near subway · Parking included"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block text-xs font-medium text-slate-300 sm:col-span-1">
                Monthly rent
                <div className="mt-1.5 flex rounded-xl border border-slate-700 bg-slate-900/70 text-sm text-slate-100 focus-within:border-brand-500">
                  <span className="flex items-center px-3 text-slate-500">$</span>
                  <input
                    type="number"
                    min={0}
                    className="w-full bg-transparent px-1 py-2 outline-none"
                    placeholder="2300"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
              </label>

              <label className="block text-xs font-medium text-slate-300 sm:col-span-2">
                Address
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  placeholder="15 Queen St · Unit 3B"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                City
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  placeholder="Toronto, ON"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block text-xs font-medium text-slate-300">
                Bedrooms
                <input
                  type="number"
                  min={0}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  placeholder="2"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                />
              </label>
              <label className="block text-xs font-medium text-slate-300">
                Bathrooms
                <input
                  type="number"
                  min={0}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  placeholder="1"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                />
              </label>
              <label className="block text-xs font-medium text-slate-300">
                Available from
                <input
                  type="date"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  value={availableFrom}
                  onChange={(e) => setAvailableFrom(e.target.value)}
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-300">
                <input
                  type="checkbox"
                  className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 text-brand-500 focus:ring-0"
                  checked={utilitiesIncluded}
                  onChange={(e) => setUtilitiesIncluded(e.target.checked)}
                />
                Utilities included in rent
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-slate-300">
                  Parking
                  <input
                    type="text"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                    placeholder="1 spot, underground"
                    value={parking}
                    onChange={(e) => setParking(e.target.value)}
                  />
                </label>
                <label className="block text-xs font-medium text-slate-300">
                  Pets
                  <input
                    type="text"
                    className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                    placeholder="Cats ok, no dogs"
                    value={pets}
                    onChange={(e) => setPets(e.target.value)}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">
                Description
                <textarea
                  className="mt-1.5 h-32 w-full resize-none rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  placeholder="Describe the layout, bedrooms/bathrooms, included utilities, parking, nearby transit, and any rules."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>
              <button
                type="button"
                onClick={handleGenerateDescription}
                className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-[11px] font-medium text-slate-100 hover:border-brand-500"
              >
                Generate description from details
              </button>
            </div>

            <p className="text-[11px] text-slate-500">
              Next step: connect this with your houses in Supabase so you can pre-fill details for
              each property automatically.
            </p>
          </form>

          <aside className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Preview & copy
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  This is the text you&apos;ll paste into the Kijiji description field.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-[11px] font-medium text-slate-100 hover:border-brand-500"
              >
                {copied ? "Copied!" : "Copy text"}
              </button>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-3 text-xs text-slate-100">
              <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed">
                {adPreview}
              </pre>
            </div>

            <div className="rounded-xl border border-dashed border-slate-700/80 bg-slate-900/60 px-3 py-2.5 text-[11px] text-slate-400">
              <p className="font-medium text-slate-300">Posting workflow</p>
              <ol className="mt-1 list-decimal space-y-1 pl-4">
                <li>Fill out the ad details on the left.</li>
                <li>Click &quot;Copy text&quot; above the preview.</li>
                <li>Open Kijiji and start a new rental listing.</li>
                <li>Paste the copied text into the description field.</li>
              </ol>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
};

export default AdvertismentDashboard;

