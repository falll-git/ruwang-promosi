"use client";

import { Check, Copy, MapPin, Navigation, Share2, TicketPercent, UserRound } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  type Branch,
  branchAddress,
  type CityId,
  getBranches,
  getCity,
  getMerchant,
  isPromoUsableAt,
  offerLabel,
  type Promotion,
  promoHref,
  promotionRules,
  visibleStatus,
} from "./data";
import { EmptyState, PromoArtwork, PromoMerchant, SaveButton } from "./promo-card";
import { DialogFrame, SiteFooter, SiteHeader } from "./site-ui";
import { useDemo } from "./store";

function ShareAction({ promo, href }: { promo: Promotion; href: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [url, setUrl] = useState("");
  const field = useRef<HTMLInputElement>(null);

  function changeOpen(next: boolean) {
    if (next) {
      setUrl(new URL(href, window.location.origin).href);
      setMessage("");
    }
    setOpen(next);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Tautan disalin.");
    } catch {
      field.current?.select();
      setMessage("Tautan dipilih. Salin dari kolom di atas.");
    }
  }

  return (
    <DialogFrame
      open={open}
      onOpenChange={changeOpen}
      title="Bagikan promo"
      description={`${promo.product} · ${offerLabel(promo.offer)}`}
      trigger={
        <button
          className="button button-secondary share-button"
          type="button"
          aria-label="Bagikan promo"
        >
          <Share2 size={18} /> <span>Bagikan</span>
        </button>
      }
    >
      <div className="share-content">
        <input className="form-input" value={url} readOnly aria-label="Tautan promo" ref={field} />
        <button type="button" className="button button-primary button-full" onClick={copy}>
          {message === "Tautan disalin." ? <Check size={17} /> : <Copy size={17} />} Salin tautan
        </button>
        <p className="action-feedback" role="status">
          {message}
        </p>
      </div>
    </DialogFrame>
  );
}

function PromotionRules({ promo }: { promo: Promotion }) {
  return (
    <>
      <dl className="promo-rules">
        {promotionRules(promo).map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {promo.terms && <p className="promo-extra-terms">{promo.terms}</p>}
    </>
  );
}

function ShowPromo({
  promo,
  branch,
  withinHours,
}: {
  promo: Promotion;
  branch?: Branch;
  withinHours: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { member, store } = useDemo();
  const canShow = promo.audience === "public" || member;
  const canOpen = Boolean(branch && withinHours);
  const ticket = useRef<HTMLDivElement>(null);
  const merchant = getMerchant(promo.merchantId);

  function isStillAvailable() {
    const latest = store.read().promos.find((entry) => entry.id === promo.id);
    return Boolean(
      branch &&
        latest &&
        latest.merchantId === promo.merchantId &&
        latest.branchIds.includes(branch.id) &&
        isPromoUsableAt(latest, Date.now()),
    );
  }

  useEffect(() => {
    if (!canOpen && open) setOpen(false);
    else if (open && canShow) ticket.current?.focus({ preventScroll: true });
  }, [open, canOpen, canShow]);

  return (
    <DialogFrame
      open={open && canOpen}
      onOpenChange={(next) => setOpen(next && isStillAvailable())}
      title={canShow ? "Tunjukkan promo ke kasir" : "Promo khusus member"}
      description={
        canShow
          ? "Tunjukkan layar ini sebelum memesan agar kasir bisa menerapkan promonya."
          : "Masuk sebagai member demo untuk membuka layar kasir."
      }
      trigger={
        <button
          className="button button-primary button-full show-promo-button"
          type="button"
          disabled={!canOpen}
          aria-describedby={withinHours ? undefined : "promo-hours-notice"}
        >
          <TicketPercent size={20} /> Tunjukkan promo ke kasir
        </button>
      }
    >
      {canOpen && canShow && branch ? (
        <div className="coupon" tabIndex={-1} ref={ticket}>
          <div className="coupon-head">
            <TicketPercent size={25} />
            <div>
              <p>{merchant?.name}</p>
              <strong>{offerLabel(promo.offer)}</strong>
            </div>
          </div>
          <div className="coupon-body">
            <h3>{promo.product}</h3>
            <div className="coupon-branch">
              <MapPin size={18} />
              <div>
                <strong>{branch.name}</strong>
                <span>{branchAddress(branch)}</span>
              </div>
            </div>
            <PromotionRules promo={promo} />
            <small>Promo demo</small>
          </div>
        </div>
      ) : canOpen && !canShow ? (
        <>
          <div className="member-account">
            <div className="member-avatar">
              <UserRound size={25} />
            </div>
            <span>
              <strong>Member Demo</strong>
              <small>member@contoh.test</small>
            </span>
          </div>
          <button
            className="button button-primary button-full"
            type="button"
            onClick={() => {
              if (isStillAvailable()) store.setMember(true);
              else setOpen(false);
            }}
          >
            Lanjut sebagai member demo
          </button>
        </>
      ) : null}
    </DialogFrame>
  );
}

function PromotionView({ promo, targetCity }: { promo: Promotion; targetCity: CityId }) {
  const { today, now } = useDemo();
  const branches = getBranches(promo, targetCity);
  const [selection, setSelection] = useState("");
  const chosen =
    branches.find((branch) => branch.id === selection) ??
    (branches.length === 1 ? branches[0] : undefined);
  const merchant = getMerchant(promo.merchantId);
  const status = visibleStatus(promo, today);
  const available = status === "Tayang";
  const withinHours = now !== null && isPromoUsableAt(promo, now);

  return (
    <main id="konten" className="site-container detail-main">
      <nav className="breadcrumbs" aria-label="Lokasi halaman">
        <a href="/">Jelajahi promo</a>
        <span aria-hidden="true">/</span>
        <span>{merchant?.name}</span>
      </nav>
      <div className="detail-grid">
        <div className="detail-visual">
          <PromoArtwork promo={promo} priority />
          <SaveButton promo={promo} className="card-save" />
        </div>
        <article className="detail-panel">
          <div className="detail-heading">
            <PromoMerchant promo={promo} />
            <h1>{promo.product}</h1>
            <p className="detail-value">{offerLabel(promo.offer)}</p>
          </div>
          {available ? (
            <fieldset className="branch-list">
              <legend>Pilih cabang</legend>
              {branches.length > 0 && <p className="branch-note">Alamat contoh untuk demo.</p>}
              {branches.map((branch) => {
                const address = branchAddress(branch);
                const mapsQuery = new URLSearchParams({ api: "1", destination: address });
                return (
                  <div className="branch-option" key={branch.id}>
                    <label className="branch-choice">
                      <input
                        type="radio"
                        name="promo-branch"
                        onChange={() => setSelection(branch.id)}
                        checked={chosen?.id === branch.id}
                      />
                      <span>
                        <strong>{branch.name}</strong>
                        <small>{address}</small>
                      </span>
                    </label>
                    <a
                      className="branch-directions"
                      href={`https://www.google.com/maps/dir/?${mapsQuery}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Lihat rute ke cabang ${branch.name} (tab baru)`}
                    >
                      <Navigation size={15} /> Lihat rute
                    </a>
                  </div>
                );
              })}
              {!branches.length && <p className="inline-empty">Cabang peserta belum tersedia.</p>}
            </fieldset>
          ) : (
            <p className="detail-unavailable">
              {status === "Berakhir"
                ? "Promo ini sudah berakhir."
                : "Promo ini sedang tidak tersedia."}
            </p>
          )}
          <section className="detail-terms" aria-labelledby="terms-title">
            <h2 id="terms-title">Syarat promo</h2>
            <PromotionRules promo={promo} />
          </section>
          {available && (
            <>
              {!withinHours && (
                <p id="promo-hours-notice" className="detail-unavailable" role="status">
                  {now === null
                    ? "Memeriksa jadwal promo."
                    : "Di luar jadwal promo. Tombol akan aktif saat hari dan jam berlaku."}
                </p>
              )}
              <div className="detail-actions">
                <ShowPromo
                  key={chosen?.id}
                  promo={promo}
                  branch={chosen}
                  withinHours={withinHours}
                />
                <ShareAction promo={promo} href={promoHref(promo.id, chosen?.city ?? targetCity)} />
              </div>
            </>
          )}
        </article>
      </div>
    </main>
  );
}

export function PromotionDetails() {
  const params = useSearchParams();
  const { promos, city } = useDemo();
  const id = params.get("id");
  const promo = promos.find((entry) => entry.id === id && entry.status !== "draft");
  const requestedCity = getCity(params.get("kota"))?.id ?? city;
  const branches = promo ? getBranches(promo) : [];
  const targetCity = branches.some((branch) => branch.city === requestedCity)
    ? requestedCity
    : (branches[0]?.city ?? requestedCity);

  return (
    <div className="public-shell detail-shell">
      <SiteHeader
        active="detail"
        displayCity={targetCity}
        afterCitySelect={() => window.location.assign("/")}
      />
      {promo ? (
        <PromotionView key={promo.id + targetCity} promo={promo} targetCity={targetCity} />
      ) : (
        <main id="konten" className="site-container saved-main">
          <EmptyState
            title="Promo tidak ditemukan."
            description="Cek katalog untuk pilihan promo yang tersedia."
          >
            <a className="button button-primary" href="/">
              Jelajahi promo
            </a>
          </EmptyState>
        </main>
      )}
      <SiteFooter />
    </div>
  );
}
