"use client";

import * as Dialog from "@radix-ui/react-dialog";
import {
  Bookmark,
  Check,
  ChevronDown,
  Compass,
  MapPin,
  Search,
  TicketPercent,
  UserRound,
  X,
} from "lucide-react";
import { type ReactElement, type ReactNode, useState } from "react";
import { cities, type CityId, defaultCity, getCity } from "./data";
import { useDemo } from "./store";

export function Brand({ admin = false }: { admin?: boolean }) {
  return (
    <a
      className="brand"
      href={admin ? "/admin/" : "/"}
      aria-label={admin ? "Panel admin Ruwang Promosi" : "Ruwang Promosi, beranda"}
    >
      <span className="brand-mark">
        <TicketPercent size={24} strokeWidth={2.25} />
      </span>
      <span className="brand-wordmark">
        ruwang<strong>promosi.</strong>
      </span>
    </a>
  );
}

export function DialogFrame({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  className = "",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactElement;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className={`dialog-content ${className}`}>
          <Dialog.Close asChild>
            <button className="icon-button dialog-close" type="button" aria-label="Tutup">
              <X size={20} />
            </button>
          </Dialog.Close>
          <Dialog.Title className="dialog-title">{title}</Dialog.Title>
          <Dialog.Description className="dialog-description">{description}</Dialog.Description>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function CityPicker({
  displayCity,
  afterSelect,
}: {
  displayCity?: CityId;
  afterSelect?: () => void;
}) {
  const { city, store } = useDemo();
  const cityId = displayCity ?? city;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<CityId>(cityId);
  const current = getCity(cityId) ?? getCity(defaultCity);
  const normalized = query.trim().toLocaleLowerCase("id-ID");
  const filtered = cities.filter((entry) =>
    `${entry.kind} ${entry.name} ${entry.province}`.toLocaleLowerCase("id-ID").includes(normalized),
  );

  function changeOpen(next: boolean) {
    if (next) {
      setSelected(cityId);
      setQuery("");
    }
    setOpen(next);
  }

  return (
    <DialogFrame
      open={open}
      onOpenChange={changeOpen}
      title="Jajan di mana?"
      description="Pilih kota atau kabupaten untuk lihat promo di sekitarmu."
      trigger={
        <button
          type="button"
          className="location-trigger"
          aria-label={`Ganti kota, sekarang ${current?.name}`}
        >
          <MapPin className="location-pin" size={17} />
          <span>{current?.name}</span>
          <ChevronDown className="location-chevron" size={15} />
        </button>
      }
    >
      <label className="search-field dialog-search">
        <Search size={19} />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari kota atau kabupaten"
          aria-label="Cari kota atau kabupaten"
        />
      </label>
      <fieldset className="city-list">
        <legend className="sr-only">Kota dan kabupaten</legend>
        {filtered.map((option) => (
          <label className="choice-row" key={option.id}>
            <input
              type="radio"
              name="demo-city"
              checked={selected === option.id}
              onChange={() => setSelected(option.id)}
            />
            <MapPin size={19} className="choice-icon" />
            <span>
              <strong>
                {option.kind} {option.name}
              </strong>
              <small>{option.province}</small>
            </span>
            {selected === option.id && <Check className="choice-check" size={19} />}
          </label>
        ))}
        {!filtered.length && (
          <p className="inline-empty">Coba cari nama kota atau provinsi lain.</p>
        )}
      </fieldset>
      <button
        className="button button-primary button-full"
        type="button"
        onClick={() => {
          store.selectCity(selected);
          setOpen(false);
          afterSelect?.();
        }}
      >
        Pilih lokasi
      </button>
    </DialogFrame>
  );
}

function MemberEntry({ mobile = false }: { mobile?: boolean }) {
  const [open, setOpen] = useState(false);
  const { member, store } = useDemo();
  return (
    <DialogFrame
      open={open}
      onOpenChange={setOpen}
      title={member ? "Akun member" : "Masuk sebagai member"}
      description={
        member
          ? "Kamu sedang memakai akun demo Ruwang Promosi."
          : "Pakai akun demo untuk mencoba promo di outlet."
      }
      trigger={
        <button
          type="button"
          className={mobile ? "mobile-nav-item" : "button button-primary member-button"}
        >
          <UserRound size={mobile ? 21 : 17} />
          {mobile ? "Member" : member ? "Akun member" : "Masuk member"}
        </button>
      }
    >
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
        type="button"
        className="button button-primary button-full"
        onClick={() => {
          store.setMember(!member);
          setOpen(false);
        }}
      >
        {member ? "Keluar dari akun demo" : "Lanjut sebagai member demo"}
      </button>
    </DialogFrame>
  );
}

export function SiteHeader({
  active,
  displayCity,
  afterCitySelect,
}: {
  active: "browse" | "saved" | "detail";
  displayCity?: CityId;
  afterCitySelect?: () => void;
}) {
  return (
    <>
      <a className="skip-link" href="#konten">
        Langsung ke konten
      </a>
      <header className="site-header">
        <div className="site-container header-inner">
          <Brand />
          <nav className="site-nav" aria-label="Navigasi utama">
            <a href="/" aria-current={active === "browse" ? "page" : undefined}>
              Jelajahi
            </a>
            <a href="/tersimpan/" aria-current={active === "saved" ? "page" : undefined}>
              Tersimpan
            </a>
          </nav>
          <div className="header-actions">
            <CityPicker displayCity={displayCity} afterSelect={afterCitySelect} />
            <MemberEntry />
          </div>
        </div>
      </header>
      {active !== "detail" && (
        <nav className="mobile-nav" aria-label="Navigasi HP">
          <a
            className="mobile-nav-item"
            href="/"
            aria-current={active === "browse" ? "page" : undefined}
          >
            <Compass size={22} />
            Jelajahi
          </a>
          <a
            className="mobile-nav-item"
            href="/tersimpan/"
            aria-current={active === "saved" ? "page" : undefined}
          >
            <Bookmark size={21} />
            Tersimpan
          </a>
          <MemberEntry mobile />
        </nav>
      )}
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container footer-inner">
        <Brand />
        <span>Data promo simulasi</span>
        <a href="/admin/" className="footer-admin">
          Panel admin demo
        </a>
      </div>
    </footer>
  );
}
