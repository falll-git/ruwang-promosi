"use client";

import {
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  LayoutGrid,
  Pencil,
  Plus,
  Search,
  TicketPercent,
} from "lucide-react";
import { useState } from "react";
import { PromotionEditor } from "./admin-editor";
import {
  formatDate,
  getBranches,
  getCity,
  getMerchant,
  offerLabel,
  type Promotion,
  type VisibleStatus,
  visibleStatus,
} from "./data";
import { EmptyState, PromoArtwork, PromoMerchant } from "./promo-card";
import { Brand } from "./site-ui";
import { useDemo } from "./store";

function AdminPromoRow({
  promo,
  status,
  onEdit,
  onPause,
}: {
  promo: Promotion;
  status: VisibleStatus;
  onEdit: () => void;
  onPause: () => void;
}) {
  const branches = getBranches(promo);
  const labels = Array.from(new Set(branches.map((branch) => getCity(branch.city)?.name)));
  return (
    <article className="admin-promo-row">
      <div className="admin-promo-item">
        <PromoArtwork promo={promo} />
        <div>
          <PromoMerchant promo={promo} />
          <h3>{promo.product}</h3>
          <p>{offerLabel(promo.offer)}</p>
        </div>
      </div>
      <div className="admin-row-status">
        <span className="status-badge" data-status={status}>
          {status}
        </span>
        <span className="admin-row-date">
          {formatDate(promo.startsOn)} – {formatDate(promo.endsOn)}
        </span>
      </div>
      <p className="admin-row-location">
        {branches.length ? (
          <>
            <strong>{branches.length} cabang</strong>
            <span>{labels.join(", ")}</span>
          </>
        ) : (
          "Cabang belum dipilih"
        )}
      </p>
      <div className="admin-row-actions">
        {(status === "Tayang" || status === "Terjadwal" || status === "Dijeda") && (
          <button
            type="button"
            className="button button-secondary row-button"
            aria-label={(status === "Dijeda" ? "Aktifkan promo " : "Jeda promo ") + promo.product}
            onClick={onPause}
          >
            {status === "Dijeda" ? "Aktifkan" : "Jeda"}
          </button>
        )}
        <button
          type="button"
          className="button button-secondary row-button"
          onClick={onEdit}
          aria-label={`Edit promo ${promo.product}`}
        >
          <Pencil size={15} /> Edit
        </button>
      </div>
    </article>
  );
}

export function AdminDashboard() {
  const { promos, today, store } = useDemo();
  const [editor, setEditor] = useState<Promotion | "new" | null>(null);
  const [notice, setNotice] = useState<{ text: string; feature?: Promotion }>();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<VisibleStatus | "Semua status">("Semua status");

  const counts = {
    Tayang: promos.filter((promo) => visibleStatus(promo, today) === "Tayang").length,
    Terjadwal: promos.filter((promo) => visibleStatus(promo, today) === "Terjadwal").length,
    Draf: promos.filter((promo) => visibleStatus(promo, today) === "Draf").length,
  };
  const trimmedQuery = query.trim().toLocaleLowerCase("id-ID");
  const filtered = promos.filter((promo) => {
    const haystack = [promo.product, getMerchant(promo.merchantId)?.name, offerLabel(promo.offer)]
      .join(" ")
      .toLocaleLowerCase("id-ID");
    return (
      (filter === "Semua status" || visibleStatus(promo, today) === filter) &&
      haystack.includes(trimmedQuery)
    );
  });

  function save(promo: Promotion) {
    store.savePromotion(promo);
    setEditor(null);
    const status = visibleStatus(promo, today);
    if (status === "Draf") setNotice({ text: "Draf promo disimpan." });
    else if (status === "Terjadwal")
      setNotice({ text: `Promo dijadwalkan mulai ${formatDate(promo.startsOn, true)}.` });
    else setNotice({ text: "Promo sudah tayang di cabang terpilih.", feature: promo });
    setFilter("Semua status");
    setQuery("");
    window.scrollTo({ top: 0 });
  }

  function pause(promo: Promotion) {
    const resumed = promo.status === "paused";
    store.savePromotion({ ...promo, status: resumed ? "published" : "paused" });
    setNotice({ text: resumed ? "Promo diaktifkan kembali." : "Promo dijeda." });
  }

  function openEditor(value: Promotion | "new") {
    setNotice(undefined);
    setEditor(value);
    window.scrollTo({ top: 0 });
  }

  const firstCity = notice?.feature ? getBranches(notice.feature)[0]?.city : undefined;

  return (
    <div className="admin-shell">
      <a className="skip-link" href="#admin-content">
        Langsung ke konten
      </a>
      <header className="admin-header">
        <div className="site-container admin-header-inner">
          <Brand admin />
          <div className="admin-header-actions">
            <span className="admin-badge">Admin demo</span>
            <a href="/" className="button button-secondary">
              Katalog publik
            </a>
          </div>
        </div>
      </header>

      <main id="admin-content" className="site-container admin-main">
        <div className="admin-page-heading">
          <div>
            <h1>{editor === "new" ? "Buat promo" : editor ? "Edit promo" : "Kelola promo"}</h1>
            <p>
              {editor
                ? "Atur penawaran dan cabang yang ikut."
                : "Buat, jadwalkan, dan pantau promo restoran."}
            </p>
          </div>
          {!editor && (
            <button
              className="button button-primary"
              type="button"
              onClick={() => openEditor("new")}
            >
              <Plus size={20} /> Buat promo
            </button>
          )}
        </div>

        {notice && (
          <div className="admin-notice" role="status">
            <CheckCircle2 size={21} />
            <span>{notice.text}</span>
            {firstCity && (
              <a
                className="button button-secondary"
                href="/"
                onClick={() => store.selectCity(firstCity)}
              >
                Lihat di katalog
              </a>
            )}
          </div>
        )}

        {editor ? (
          <PromotionEditor
            key={editor === "new" ? "new" : editor.id}
            today={today}
            existing={editor === "new" ? undefined : editor}
            onBack={() => {
              setEditor(null);
              window.scrollTo({ top: 0 });
            }}
            onSave={save}
          />
        ) : (
          <>
            <div className="admin-stats">
              {(
                [
                  { label: "Tayang", icon: TicketPercent },
                  { label: "Terjadwal", icon: CalendarClock },
                  { label: "Draf", icon: ClipboardList },
                ] as const
              ).map(({ label, icon: Icon }) => (
                <button
                  className="admin-stat"
                  type="button"
                  key={label}
                  aria-pressed={filter === label}
                  onClick={() => setFilter(filter === label ? "Semua status" : label)}
                >
                  <span className="stat-icon">
                    <Icon size={23} />
                  </span>
                  <span>
                    <small>{label}</small>
                    <strong>{counts[label]}</strong>
                  </span>
                </button>
              ))}
            </div>

            <section className="admin-panel admin-list-panel" aria-labelledby="admin-list-title">
              <div className="admin-list-toolbar">
                <h2 id="admin-list-title">
                  <LayoutGrid size={22} /> Daftar promo
                </h2>
                <div className="admin-filters">
                  <label className="search-field admin-search">
                    <Search size={18} />
                    <input
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      aria-label="Cari promo admin"
                      placeholder="Cari promo"
                    />
                  </label>
                  <label className="sort-field admin-status-filter">
                    <select
                      aria-label="Saring status"
                      value={filter}
                      onChange={(event) => setFilter(event.target.value as typeof filter)}
                    >
                      {["Semua status", "Tayang", "Terjadwal", "Draf", "Dijeda", "Berakhir"].map(
                        (status) => (
                          <option key={status}>{status}</option>
                        ),
                      )}
                    </select>
                    <ChevronDown size={15} className="select-chevron" />
                  </label>
                </div>
              </div>
              {filtered.length ? (
                <div className="admin-promo-list">
                  {filtered.map((promo) => (
                    <AdminPromoRow
                      key={promo.id}
                      promo={promo}
                      status={visibleStatus(promo, today)}
                      onEdit={() => openEditor(promo)}
                      onPause={() => pause(promo)}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Belum ada promo yang cocok."
                  description="Ganti kata kunci atau pilih status lain."
                />
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
