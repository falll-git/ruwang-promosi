"use client";

import { Bookmark, CalendarDays, MapPin, TicketPercent, UserRound } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import {
  audienceLabels,
  type CityId,
  formatBranchCount,
  formatDate,
  getBranches,
  getMerchant,
  offerLabel,
  photoPath,
  photos,
  type Promotion,
  promoHref,
} from "./data";
import { useDemo } from "./store";

export function PromoMerchant({ promo }: { promo: Promotion }) {
  return (
    <div className="promo-merchant">
      <span className="merchant-caption">{getMerchant(promo.merchantId)?.name}</span>
      {promo.audience === "member" && (
        <span className="member-chip">
          <UserRound size={13} /> {audienceLabels.member}
        </span>
      )}
    </div>
  );
}

export function SaveButton({ promo, className = "" }: { promo: Promotion; className?: string }) {
  const { favorites, store } = useDemo();
  const saved = favorites.includes(promo.id);
  return (
    <button
      className={`icon-button save-button ${className}`}
      aria-label={`Simpan promo ${promo.product}`}
      aria-pressed={saved}
      type="button"
      onClick={() => store.toggleFavorite(promo.id)}
    >
      <Bookmark size={20} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

export function PromoArtwork({
  promo,
  className = "",
  priority = false,
}: {
  promo: Promotion;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={`promo-artwork art-${promo.photo} ${className}`}>
      <Image
        src={photoPath(promo.photo)}
        alt={photos[promo.photo].alt}
        fill
        sizes="(max-width: 610px) 100vw, (max-width: 950px) 50vw, 40vw"
        loading={priority ? "eager" : "lazy"}
      />
    </div>
  );
}

export function PromoCard({
  promo,
  city,
  index = 0,
}: {
  promo: Promotion;
  city?: CityId;
  index?: number;
}) {
  const scoped = city ? getBranches(promo, city) : [];
  const branches = scoped.length ? scoped : getBranches(promo);
  const targetCity = scoped.length ? city : branches[0]?.city;
  const href = promoHref(promo.id, targetCity);
  const memberLabel = promo.audience === "member" ? ` · ${audienceLabels.member}` : "";
  return (
    <article className="promo-card">
      <a
        href={href}
        className="promo-card-link"
        aria-label={`Lihat promo ${promo.product}${memberLabel}`}
      >
        <PromoArtwork promo={promo} priority={index < 3} />
        <span className="offer-chip">
          <TicketPercent size={16} /> {offerLabel(promo.offer)}
        </span>
        <div className="promo-card-body">
          <PromoMerchant promo={promo} />
          <h3>{promo.product}</h3>
          <div className="promo-meta">
            <span>
              <MapPin size={15} />
              {formatBranchCount(branches.length)}
            </span>
            <span>
              <CalendarDays size={15} />
              s.d. {formatDate(promo.endsOn)}
            </span>
          </div>
        </div>
      </a>
      <SaveButton promo={promo} className="card-save" />
    </article>
  );
}

export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <TicketPercent size={30} />
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </div>
  );
}
