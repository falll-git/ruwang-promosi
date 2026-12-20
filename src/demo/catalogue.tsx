"use client";

import {
  ArrowDownWideNarrow,
  ChevronDown,
  Coffee,
  CupSoda,
  IceCreamCone,
  LayoutGrid,
  MapPin,
  Search,
  TicketPercent,
  Utensils,
  X,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import {
  audienceLabels,
  type Category,
  categories,
  getBranches,
  getCity,
  getMerchant,
  offerLabel,
  type Promotion,
  promoHref,
  visibleStatus,
} from "./data";
import { EmptyState, PromoCard } from "./promo-card";
import { SiteFooter, SiteHeader } from "./site-ui";
import { useDemo } from "./store";

const categoryIcons = { kopi: Coffee, makanan: Utensils, dessert: IceCreamCone, minuman: CupSoda };
const filters = [{ id: "all", label: "Semua promo" }, ...categories] as const;
type Sort = "featured" | "ending" | "latest";

function sortPromos(promos: Promotion[], sort: Sort) {
  return promos.sort((first, second) => {
    if (sort === "ending") return first.endsOn.localeCompare(second.endsOn);
    if (sort === "latest") return second.startsOn.localeCompare(first.startsOn);
    return Number(Boolean(second.featured)) - Number(Boolean(first.featured));
  });
}

function Hero({ featured }: { featured?: Promotion }) {
  const { city } = useDemo();
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-media">
        <Image
          src="/kuliner/hero.webp"
          alt=""
          fill
          priority
          sizes="(max-width: 710px) 100vw, 65vw"
        />
      </div>
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-copy">
        <span className="hero-location">
          <MapPin size={16} /> {getCity(city)?.name}
        </span>
        <h1 id="hero-title">
          Lagi ngidam
          <br />
          <em>apa?</em>
        </h1>
        <p>Temuin promo makan, ngopi, dan ngemil di kotamu.</p>
        <a href="#katalog" className="button button-yellow hero-cta">
          <TicketPercent size={19} /> Jelajahi promo
        </a>
      </div>
      {featured?.photo === "kopi" && (
        <a
          href={promoHref(featured.id, city)}
          className="hero-ticket"
          aria-label={`Lihat promo pilihan ${featured.product}${
            featured.audience === "member" ? ` · ${audienceLabels.member}` : ""
          }`}
        >
          <span>{featured.product}</span>
          <strong>{offerLabel(featured.offer)}</strong>
          {featured.audience === "member" && <span>{audienceLabels.member}</span>}
        </a>
      )}
    </section>
  );
}

export function Catalogue() {
  const { city, promos, today } = useDemo();
  const [category, setCategory] = useState<Category | "all">("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("featured");
  const localOffers = promos.filter(
    (promo) => visibleStatus(promo, today) === "Tayang" && getBranches(promo, city).length > 0,
  );
  const needle = query.trim().toLocaleLowerCase("id-ID");
  const offers = sortPromos(
    localOffers.filter((promo) => {
      const haystack = [
        promo.product,
        getMerchant(promo.merchantId)?.name,
        offerLabel(promo.offer),
        ...getBranches(promo, city).map((branch) => branch.name),
      ]
        .join(" ")
        .toLocaleLowerCase("id-ID");
      return (category === "all" || promo.category === category) && haystack.includes(needle);
    }),
    sort,
  );

  return (
    <div className="public-shell">
      <SiteHeader active="browse" />
      <main id="konten" className="site-container public-main">
        <Hero featured={localOffers.find((promo) => promo.featured)} />
        <section id="katalog" className="catalog-section" aria-labelledby="catalog-title">
          <div className="catalog-heading">
            <div>
              <h2 id="catalog-title">Promo di {getCity(city)?.name}</h2>
              <p aria-live="polite">{offers.length} promo tersedia</p>
            </div>
            <div className="search-field catalog-search">
              <Search size={20} />
              <input
                type="search"
                placeholder="Cari menu atau tempat jajan"
                aria-label="Cari promo"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <button
                  className="search-clear"
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => setQuery("")}
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          <div className="catalog-tools">
            <fieldset className="category-list">
              <legend className="sr-only">Kategori promo</legend>
              {filters.map((filter) => {
                const Icon = filter.id === "all" ? LayoutGrid : categoryIcons[filter.id];
                return (
                  <button
                    key={filter.id}
                    type="button"
                    className="category-button"
                    aria-pressed={filter.id === category}
                    onClick={() => setCategory(filter.id)}
                  >
                    <Icon size={17} />
                    {filter.label}
                  </button>
                );
              })}
            </fieldset>
            <label className="sort-field">
              <ArrowDownWideNarrow size={18} />
              <select
                aria-label="Urutkan promo"
                value={sort}
                onChange={(event) => setSort(event.target.value as Sort)}
              >
                <option value="featured">Rekomendasi</option>
                <option value="latest">Terbaru</option>
                <option value="ending">Segera berakhir</option>
              </select>
              <ChevronDown size={15} className="select-chevron" />
            </label>
          </div>

          {offers.length ? (
            <div className="promo-grid">
              {offers.map((promo, index) => (
                <PromoCard key={promo.id} promo={promo} city={city} index={index} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Belum ketemu promo."
              description="Coba kata kunci lain, ganti kategori, atau pilih kota lain."
            >
              {(query || category !== "all") && (
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory("all");
                  }}
                >
                  Reset filter
                </button>
              )}
            </EmptyState>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function SavedCatalogue() {
  const { promos, favorites, city, today } = useDemo();
  const savedPromos = favorites.flatMap((id) => {
    const promo = promos.find((option) => option.id === id);
    return promo && visibleStatus(promo, today) === "Tayang" ? [promo] : [];
  });

  return (
    <div className="public-shell">
      <SiteHeader active="saved" />
      <main id="konten" className="site-container public-main saved-main">
        <div className="page-heading">
          <h1>Promo tersimpan</h1>
          <p>Kumpulan promo yang ingin kamu cek lagi.</p>
        </div>
        {savedPromos.length ? (
          <div className="promo-grid">
            {savedPromos.map((promo, index) => (
              <PromoCard key={promo.id} promo={promo} city={city} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Belum ada promo tersimpan."
            description="Tekan ikon simpan di kartu promo favoritmu."
          >
            <a className="button button-primary" href="/">
              Jelajahi promo
            </a>
          </EmptyState>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
