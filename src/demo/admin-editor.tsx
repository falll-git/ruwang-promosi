"use client";

import { CalendarDays, Check, ChevronDown, MapPin, TicketPercent } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import {
  audienceLabels,
  branchAddress,
  categories,
  cities,
  dateAfter,
  formatDate,
  getBranches,
  getMerchant,
  merchants,
  type Offer,
  offerKinds,
  offerLabel,
  type PromoAudience,
  type PromoSchedule,
  type Promotion,
  promotionRules,
  renewSamplePeriod,
  serviceLabel,
  type ServiceMode,
  serviceModes,
  weekdays,
} from "./data";
import { PromoArtwork, PromoMerchant } from "./promo-card";

interface EditorData {
  merchantId: string;
  product: string;
  kind: Offer["kind"];
  value: string;
  buy: string;
  free: string;
  startsOn: string;
  endsOn: string;
  autoRenewPeriod: boolean;
  terms: string;
  service: ServiceMode;
  audience: PromoAudience;
  minimumSpend: string;
  schedule?: PromoSchedule;
  branchIds: string[];
}

const steps = ["Detail promo", "Cabang peserta", "Pratinjau"] as const;

function startEditor(today: string, existing?: Promotion): EditorData {
  return {
    merchantId: existing?.merchantId ?? merchants[0].id,
    product: existing?.product ?? merchants[0].menu[0].name,
    kind: existing?.offer.kind ?? "bogo",
    value: existing && existing.offer.kind !== "bogo" ? String(existing.offer.value) : "",
    buy: existing?.offer.kind === "bogo" ? String(existing.offer.buy) : "1",
    free: existing?.offer.kind === "bogo" ? String(existing.offer.free) : "1",
    startsOn: existing?.startsOn ?? today,
    endsOn: existing?.endsOn ?? dateAfter(today, 7),
    autoRenewPeriod: existing?.autoRenewPeriod ?? false,
    service: existing?.service ?? "Semua pesanan",
    audience: existing?.audience ?? "public",
    minimumSpend: existing?.minimumSpend?.toString() ?? "",
    schedule: existing?.schedule,
    terms: existing?.terms ?? "",
    branchIds: existing?.branchIds ?? [],
  };
}

function readOffer(draft: EditorData): Offer | undefined {
  const positiveInt = (value: number) => Number.isSafeInteger(value) && value > 0;
  if (draft.kind === "bogo") {
    const buy = Number(draft.buy);
    const free = Number(draft.free);
    return positiveInt(buy) && positiveInt(free) ? { kind: "bogo", buy, free } : undefined;
  }

  const value = Number(draft.value);
  if (!positiveInt(value) || (draft.kind === "percentage" && value > 100)) return undefined;
  return { kind: draft.kind, value };
}

export function PromotionEditor({
  today,
  existing,
  onBack,
  onSave,
}: {
  today: string;
  existing?: Promotion;
  onBack: () => void;
  onSave: (promotion: Promotion) => void;
}) {
  const [draft, setDraft] = useState(() => startEditor(today, existing));
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const [id] = useState(() => existing?.id ?? "");
  const merchant = getMerchant(draft.merchantId);
  const product = merchant?.menu.find((item) => item.name === draft.product);
  const offer = readOffer(draft);
  const schedule = draft.schedule;
  const minimumSpend = draft.minimumSpend ? Number(draft.minimumSpend) : undefined;
  const samplePeriod =
    draft.autoRenewPeriod && existing ? renewSamplePeriod(existing, today) : undefined;
  const startsOn = samplePeriod?.startsOn ?? draft.startsOn;
  const endsOn = samplePeriod?.endsOn ?? draft.endsOn;
  const preview: Promotion | undefined =
    product && offer
      ? {
          id,
          merchantId: draft.merchantId,
          product: draft.product,
          photo: product.photo,
          category: product.category,
          offer,
          startsOn,
          endsOn,
          autoRenewPeriod: draft.autoRenewPeriod,
          branchIds: draft.branchIds,
          service: draft.service,
          audience: draft.audience,
          minimumSpend,
          schedule,
          terms: draft.terms.trim(),
          status: "draft",
          featured: existing?.featured,
        }
      : undefined;

  function change<K extends keyof EditorData>(key: K, value: EditorData[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setError("");
  }

  function changeDate(key: "startsOn" | "endsOn", value: string) {
    setDraft((current) => ({ ...current, startsOn, endsOn, [key]: value, autoRenewPeriod: false }));
    setError("");
  }

  function selectMerchant(merchantId: string) {
    setDraft((current) => ({
      ...current,
      merchantId,
      product: getMerchant(merchantId)?.menu[0]?.name ?? "",
      branchIds: [],
    }));
    setError("");
  }

  function toggleBranch(branchId: string) {
    change(
      "branchIds",
      draft.branchIds.includes(branchId)
        ? draft.branchIds.filter((selected) => selected !== branchId)
        : [...draft.branchIds, branchId],
    );
  }

  function move(next: number) {
    setError("");
    setStep(next);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function validateDetails() {
    if (!product || !offer) return "Pilih menu dan isi nilai penawaran yang valid.";
    if (!startsOn || !endsOn) return "Isi tanggal mulai dan tanggal berakhir.";
    if (endsOn < startsOn) return "Tanggal berakhir harus sama atau setelah tanggal mulai.";
    if (minimumSpend !== undefined && (!Number.isSafeInteger(minimumSpend) || minimumSpend < 1))
      return "Isi minimum belanja dengan nominal rupiah yang valid.";
    if (schedule) {
      if (!schedule.days.length) return "Pilih minimal satu hari berlaku.";
      if (!schedule.startsAt || !schedule.endsAt) return "Isi jam mulai dan jam selesai.";
      if (schedule.startsAt === schedule.endsAt) return "Jam mulai dan jam selesai harus berbeda.";
    }
    return "";
  }

  function goForward(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 2) {
      submit(true);
      return;
    }
    const issue =
      step === 0 ? validateDetails() : draft.branchIds.length ? "" : "Pilih minimal satu cabang.";
    if (issue) {
      setError(issue);
      return;
    }
    move(step + 1);
  }

  function submit(publish: boolean) {
    const issue = validateDetails();
    if (issue) {
      move(0);
      setError(issue);
      return;
    }
    if (!preview) return;
    if (publish && !getBranches(preview).length) {
      move(1);
      setError("Pilih minimal satu cabang untuk menerbitkan promo.");
      return;
    }
    if (publish && endsOn < today) {
      move(0);
      setError("Pilih tanggal berakhir yang masih berlaku.");
      return;
    }
    onSave({
      ...preview,
      id: id || `promo-${globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36)}`,
      status: publish ? "published" : "draft",
    });
  }

  const eligible = preview ? getBranches(preview) : [];
  const coverage = cities.filter((city) => eligible.some((branch) => branch.city === city.id));
  const selectedBranchCount = eligible.length;

  return (
    <section className="admin-editor">
      <ol className="admin-steps" aria-label="Langkah publikasi">
        {steps.map((label, index) => (
          <li key={label}>
            <button
              type="button"
              aria-current={index === step ? "step" : undefined}
              disabled={index > step}
              onClick={() => move(index)}
            >
              <span className="step-marker">{index < step ? <Check size={17} /> : index + 1}</span>
              <span>{label}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="editor-grid">
        <form className="admin-panel editor-form" onSubmit={goForward} noValidate>
          <div className="editor-heading">
            <h2 ref={heading} tabIndex={-1}>
              {steps[step]}
            </h2>
            {step === 1 && <p>Promo muncul di kota cabang yang dipilih.</p>}
          </div>

          {step === 0 && (
            <>
              <div className="form-grid">
                <label className="field-label">
                  Restoran / brand
                  <span className="form-select">
                    <select
                      className="form-input"
                      value={draft.merchantId}
                      onChange={(event) => selectMerchant(event.target.value)}
                    >
                      {merchants.map((entry) => (
                        <option key={entry.id} value={entry.id}>
                          {entry.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={16} />
                  </span>
                </label>
                <label className="field-label">
                  Menu promo
                  <span className="form-select">
                    <select
                      className="form-input"
                      value={draft.product}
                      onChange={(event) => change("product", event.target.value)}
                    >
                      {merchant?.menu.map((item) => (
                        <option key={item.name}>{item.name}</option>
                      ))}
                    </select>
                    <ChevronDown size={16} />
                  </span>
                </label>
              </div>
              <fieldset className="offer-type">
                <legend>Jenis penawaran</legend>
                <div className="offer-options">
                  {offerKinds.map((kind) => (
                    <button
                      className="category-button"
                      type="button"
                      key={kind.id}
                      aria-pressed={draft.kind === kind.id}
                      onClick={() => {
                        if (draft.kind === kind.id) return;
                        setDraft((current) => ({ ...current, kind: kind.id, value: "" }));
                        setError("");
                      }}
                    >
                      {kind.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              {draft.kind === "bogo" ? (
                <div className="form-grid">
                  <label className="field-label">
                    Jumlah beli
                    <input
                      className="form-input"
                      type="number"
                      min="1"
                      value={draft.buy}
                      onChange={(event) => change("buy", event.target.value)}
                    />
                  </label>
                  <label className="field-label">
                    Jumlah gratis
                    <input
                      className="form-input"
                      type="number"
                      min="1"
                      value={draft.free}
                      onChange={(event) => change("free", event.target.value)}
                    />
                  </label>
                </div>
              ) : (
                <label className="field-label">
                  {draft.kind === "percentage" ? "Persentase diskon (%)" : "Nominal (Rp)"}
                  <input
                    className="form-input"
                    type="number"
                    min="1"
                    max={draft.kind === "percentage" ? 100 : undefined}
                    value={draft.value}
                    onChange={(event) => change("value", event.target.value)}
                  />
                </label>
              )}
              <div className="form-grid">
                <label className="field-label">
                  Mulai berlaku
                  <input
                    className="form-input"
                    type="date"
                    value={startsOn}
                    onChange={(event) => changeDate("startsOn", event.target.value)}
                  />
                </label>
                <label className="field-label">
                  Berakhir
                  <input
                    className="form-input"
                    type="date"
                    value={endsOn}
                    onChange={(event) => changeDate("endsOn", event.target.value)}
                  />
                </label>
              </div>
              {existing?.autoRenewPeriod && (
                <p className="editor-hint">
                  {draft.autoRenewPeriod
                    ? "Periode promo contoh diperbarui otomatis. Ubah tanggal untuk menetapkan periode tetap."
                    : "Periode promo mengikuti tanggal yang ditetapkan."}
                </p>
              )}
              <div className="form-grid access-fields">
                <label className="field-label">
                  Akses promo
                  <span className="form-select">
                    <select
                      className="form-input"
                      value={draft.audience}
                      onChange={(event) => change("audience", event.target.value as PromoAudience)}
                    >
                      {Object.entries(audienceLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={16} />
                  </span>
                </label>
                <label className="field-label">
                  Cara pesan
                  <span className="form-select">
                    <select
                      className="form-input"
                      value={draft.service}
                      onChange={(event) => change("service", event.target.value as ServiceMode)}
                    >
                      {serviceModes.map((service) => (
                        <option key={service} value={service}>
                          {serviceLabel(service)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={16} />
                  </span>
                </label>
              </div>
              <label className="field-label">
                Minimum belanja (opsional)
                <input
                  className="form-input"
                  type="number"
                  min="1"
                  inputMode="numeric"
                  value={draft.minimumSpend}
                  onChange={(event) => change("minimumSpend", event.target.value)}
                  placeholder="Tanpa minimum"
                />
              </label>
              <div className="editor-schedule">
                <label className="schedule-toggle">
                  <input
                    type="checkbox"
                    checked={Boolean(schedule)}
                    onChange={(event) =>
                      change(
                        "schedule",
                        event.target.checked
                          ? { days: [...weekdays], startsAt: "10:00", endsAt: "20:00" }
                          : undefined,
                      )
                    }
                  />
                  <span>
                    <strong>Atur hari dan jam promo</strong>
                    <small>
                      {schedule
                        ? "Jadwal memakai waktu setempat di cabang (WIB)."
                        : "Berlaku sepanjang hari selama periode promo."}
                    </small>
                  </span>
                </label>
                {schedule && (
                  <>
                    <fieldset className="schedule-days">
                      <legend>Hari berlaku</legend>
                      <div className="weekday-options">
                        {weekdays.map((day) => (
                          <label key={day} className="weekday-option">
                            <input
                              type="checkbox"
                              aria-label={day}
                              checked={schedule.days.includes(day)}
                              onChange={(event) =>
                                change("schedule", {
                                  ...schedule,
                                  days: event.target.checked
                                    ? [...schedule.days, day]
                                    : schedule.days.filter((selected) => selected !== day),
                                })
                              }
                            />
                            {day.slice(0, 3)}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="form-grid">
                      <label className="field-label">
                        Jam mulai
                        <input
                          className="form-input"
                          type="time"
                          value={schedule.startsAt}
                          onChange={(event) =>
                            change("schedule", { ...schedule, startsAt: event.target.value })
                          }
                        />
                      </label>
                      <label className="field-label">
                        Jam selesai
                        <input
                          className="form-input"
                          type="time"
                          value={schedule.endsAt}
                          onChange={(event) =>
                            change("schedule", { ...schedule, endsAt: event.target.value })
                          }
                        />
                      </label>
                    </div>
                  </>
                )}
              </div>
              <label className="field-label">
                Syarat tambahan (opsional)
                <textarea
                  className="form-input"
                  rows={2}
                  maxLength={320}
                  value={draft.terms}
                  onChange={(event) => change("terms", event.target.value)}
                  placeholder="Misalnya, berlaku untuk ukuran reguler."
                />
              </label>
            </>
          )}

          {step === 1 && (
            <div className="admin-branch-groups">
              <button
                type="button"
                className="button button-secondary all-branches"
                onClick={() =>
                  change(
                    "branchIds",
                    draft.branchIds.length === merchant?.branches.length
                      ? []
                      : (merchant?.branches ?? []).map((branch) => branch.id),
                  )
                }
              >
                {draft.branchIds.length === merchant?.branches.length
                  ? "Kosongkan pilihan"
                  : "Pilih semua cabang"}
              </button>
              {cities.map((city) => {
                const branches =
                  merchant?.branches.filter((branch) => branch.city === city.id) ?? [];
                if (!branches.length) return null;
                return (
                  <fieldset key={city.id}>
                    <legend>
                      {city.kind} {city.name}
                    </legend>
                    <div className="admin-branch-list">
                      {branches.map((branch) => (
                        <label className="choice-row admin-branch" key={branch.id}>
                          <MapPin size={19} className="choice-icon" />
                          <span>
                            <strong>{branch.name}</strong>
                            <small>{branchAddress(branch)}</small>
                          </span>
                          <input
                            type="checkbox"
                            checked={draft.branchIds.includes(branch.id)}
                            onChange={() => toggleBranch(branch.id)}
                          />
                        </label>
                      ))}
                    </div>
                  </fieldset>
                );
              })}
            </div>
          )}

          {step === 2 && preview && (
            <dl className="admin-review">
              <div>
                <dt>Restoran / brand</dt>
                <dd>{merchant?.name}</dd>
              </div>
              <div>
                <dt>Penawaran</dt>
                <dd>
                  {offerLabel(preview.offer)} · {preview.product}
                </dd>
              </div>
              <div>
                <dt>Akses promo</dt>
                <dd>{audienceLabels[preview.audience]}</dd>
              </div>
              {promotionRules(preview).map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              <div>
                <dt>Cabang peserta</dt>
                <dd>
                  {eligible
                    .map(
                      (branch) =>
                        `${branch.name}, ${cities.find((city) => city.id === branch.city)?.name}`,
                    )
                    .join(" · ")}
                </dd>
              </div>
              {preview.terms && (
                <div>
                  <dt>Syarat tambahan</dt>
                  <dd className="promo-extra-terms">{preview.terms}</dd>
                </div>
              )}
            </dl>
          )}

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="editor-actions">
            <button
              className="button button-secondary"
              type="button"
              onClick={step === 0 ? onBack : () => move(step - 1)}
            >
              Kembali
            </button>
            {existing?.status !== "published" && (
              <button
                className="button button-secondary"
                type="button"
                onClick={() => submit(false)}
              >
                Simpan draf
              </button>
            )}
            <button className="button button-primary" type="submit">
              {step === 0
                ? "Pilih cabang"
                : step === 1
                  ? "Lihat pratinjau"
                  : startsOn > today
                    ? "Jadwalkan promo"
                    : "Terbitkan promo"}
            </button>
          </div>
        </form>

        <aside className="admin-panel admin-preview" aria-label="Pratinjau kartu promo">
          <h2>Pratinjau kartu</h2>
          {preview ? (
            <div className="preview-card">
              <div className="preview-media">
                <PromoArtwork promo={preview} priority />
                <span className="offer-chip">
                  <TicketPercent size={15} />
                  {offerLabel(preview.offer)}
                </span>
              </div>
              <div className="preview-copy">
                <PromoMerchant promo={preview} />
                <h3>{preview.product}</h3>
                <div className="promo-meta">
                  <span>
                    <MapPin size={15} />
                    {selectedBranchCount} cabang
                  </span>
                  {endsOn && (
                    <span>
                      <CalendarDays size={15} />
                      s.d. {formatDate(endsOn)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p className="inline-empty">Isi penawaran untuk melihat kartu promo.</p>
          )}
          <div className="preview-coverage">
            <strong>Lokasi tayang</strong>
            {coverage.length ? (
              <ul>
                {coverage.map((city) => (
                  <li key={city.id}>{city.name}</li>
                ))}
              </ul>
            ) : (
              <p>Pilih cabang untuk melihat lokasi tayang.</p>
            )}
          </div>
          {product && (
            <p className="preview-category">
              Kategori {categories.find((category) => category.id === product.category)?.label}
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
