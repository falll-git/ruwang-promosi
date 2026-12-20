export const cities = [
  { id: "surabaya", name: "Surabaya", province: "Jawa Timur", kind: "Kota" },
  { id: "sidoarjo", name: "Sidoarjo", province: "Jawa Timur", kind: "Kabupaten" },
  { id: "bandung", name: "Bandung", province: "Jawa Barat", kind: "Kota" },
  { id: "jakarta-selatan", name: "Jakarta Selatan", province: "DKI Jakarta", kind: "Kota" },
] as const;

export type CityId = (typeof cities)[number]["id"];
export const defaultCity: CityId = "surabaya";

export const categories = [
  { id: "kopi", label: "Kopi" },
  { id: "makanan", label: "Makanan" },
  { id: "dessert", label: "Dessert" },
  { id: "minuman", label: "Minuman" },
] as const;

export type Category = (typeof categories)[number]["id"];

export const photos = {
  kopi: { label: "Es kopi susu", alt: "Dua gelas es kopi susu gula aren" },
  ayam: { label: "Ayam geprek", alt: "Ayam geprek sambal merah dengan nasi dan mentimun" },
  donat: { label: "Donat glaze", alt: "Donat dengan glasir stroberi, cokelat, dan vanila" },
  matcha: { label: "Matcha latte", alt: "Es matcha latte dengan lapisan susu dan es" },
  burger: { label: "Smash burger", alt: "Smash burger keju dan kentang goreng" },
  tea: { label: "Peach iced tea", alt: "Dua gelas peach iced tea dengan es dan irisan buah" },
} as const;

export type PhotoId = keyof typeof photos;

interface MenuItem {
  name: string;
  category: Category;
  photo: PhotoId;
}

export interface Branch {
  id: string;
  name: string;
  area: string;
  city: CityId;
  street: string;
}

interface Merchant {
  id: string;
  name: string;
  menu: MenuItem[];
  branches: Branch[];
}

export const merchants: Merchant[] = [
  {
    id: "kopi-sore",
    name: "Kopi Sore",
    menu: [
      { name: "Es Kopi Susu Aren", category: "kopi", photo: "kopi" },
      { name: "Es Kopi Susu Pandan", category: "kopi", photo: "kopi" },
    ],
    branches: [
      {
        id: "sore-tunjungan",
        name: "Tunjungan",
        area: "Genteng",
        city: "surabaya",
        street: "Jl. Tunjungan No. 62",
      },
      {
        id: "sore-darmo",
        name: "Darmo",
        area: "Wonokromo",
        city: "surabaya",
        street: "Jl. Raya Darmo No. 84",
      },
      {
        id: "sore-waru",
        name: "Waru",
        area: "Waru",
        city: "sidoarjo",
        street: "Jl. Raya Waru No. 18",
      },
      {
        id: "sore-dago",
        name: "Dago",
        area: "Coblong",
        city: "bandung",
        street: "Jl. Ir. H. Juanda No. 102",
      },
    ],
  },
  {
    id: "ayam-rame",
    name: "Ayam Rame",
    menu: [
      { name: "Paket Ayam Geprek", category: "makanan", photo: "ayam" },
      { name: "Ayam Geprek Sambal Bawang", category: "makanan", photo: "ayam" },
    ],
    branches: [
      {
        id: "rame-keputih",
        name: "Keputih",
        area: "Sukolilo",
        city: "surabaya",
        street: "Jl. Keputih Tegal No. 31",
      },
      {
        id: "rame-gedangan",
        name: "Gedangan",
        area: "Gedangan",
        city: "sidoarjo",
        street: "Jl. Raya Gedangan No. 54",
      },
    ],
  },
  {
    id: "donat-kawan",
    name: "Donat Kawan",
    menu: [{ name: "Donat Glaze Mix", category: "dessert", photo: "donat" }],
    branches: [
      {
        id: "kawan-manyar",
        name: "Manyar",
        area: "Gubeng",
        city: "surabaya",
        street: "Jl. Manyar Kertoarjo No. 52",
      },
      {
        id: "kawan-sukajadi",
        name: "Sukajadi",
        area: "Sukajadi",
        city: "bandung",
        street: "Jl. Sukajadi No. 148",
      },
    ],
  },
  {
    id: "temu-matcha",
    name: "Temu Matcha",
    menu: [{ name: "Matcha Oat Latte", category: "minuman", photo: "matcha" }],
    branches: [
      {
        id: "temu-kertajaya",
        name: "Kertajaya",
        area: "Gubeng",
        city: "surabaya",
        street: "Jl. Kertajaya No. 91",
      },
      {
        id: "temu-cikajang",
        name: "Cikajang",
        area: "Kebayoran Baru",
        city: "jakarta-selatan",
        street: "Jl. Cikajang No. 24",
      },
    ],
  },
  {
    id: "smash-gang",
    name: "Smash Gang",
    menu: [{ name: "Smash Burger & Kentang", category: "makanan", photo: "burger" }],
    branches: [
      {
        id: "smash-wiyung",
        name: "Wiyung",
        area: "Wiyung",
        city: "surabaya",
        street: "Jl. Raya Wiyung No. 26",
      },
      {
        id: "smash-tebet",
        name: "Tebet",
        area: "Tebet",
        city: "jakarta-selatan",
        street: "Jl. Tebet Barat Dalam Raya No. 38",
      },
    ],
  },
  {
    id: "teh-lagi",
    name: "Teh Lagi",
    menu: [{ name: "Peach Iced Tea", category: "minuman", photo: "tea" }],
    branches: [
      {
        id: "teh-rungkut",
        name: "Rungkut",
        area: "Rungkut",
        city: "surabaya",
        street: "Jl. Rungkut Madya No. 46",
      },
      {
        id: "teh-taman",
        name: "Taman",
        area: "Taman",
        city: "sidoarjo",
        street: "Jl. Raya Geluran No. 22",
      },
    ],
  },
];

export type Offer =
  | { kind: "percentage"; value: number }
  | { kind: "discount"; value: number }
  | { kind: "bundle"; value: number }
  | { kind: "bogo"; buy: number; free: number };

export const offerKinds = [
  { id: "bogo", label: "Beli & gratis" },
  { id: "percentage", label: "Diskon persen" },
  { id: "discount", label: "Potongan rupiah" },
  { id: "bundle", label: "Harga paket" },
] as const;

export const serviceModes = ["Semua pesanan", "Makan di tempat", "Bawa pulang"] as const;
export type ServiceMode = (typeof serviceModes)[number];

export const audienceLabels = { public: "Untuk semua", member: "Khusus member" } as const;
export type PromoAudience = keyof typeof audienceLabels;

export const weekdays = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;

export interface PromoSchedule {
  days: (typeof weekdays)[number][];
  startsAt: string;
  endsAt: string;
}

export interface Promotion {
  id: string;
  merchantId: string;
  product: string;
  photo: PhotoId;
  category: Category;
  offer: Offer;
  branchIds: string[];
  startsOn: string;
  endsOn: string;
  autoRenewPeriod: boolean;
  service: ServiceMode;
  audience: PromoAudience;
  minimumSpend?: number;
  schedule?: PromoSchedule;
  terms: string;
  status: "draft" | "published" | "paused";
  featured?: boolean;
}

export type VisibleStatus = "Tayang" | "Terjadwal" | "Draf" | "Dijeda" | "Berakhir";

const indonesiaDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" });
const indonesiaTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export const dateInIndonesia = (date = new Date()) => indonesiaDate.format(date);

export function dateAfter(date: string, days: number) {
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function renewSamplePeriod(promo: Promotion, today: string): Promotion {
  if (!promo.autoRenewPeriod || (promo.startsOn <= today && today <= promo.endsOn)) return promo;

  const dayMs = 86_400_000;
  const start = Date.parse(promo.startsOn);
  const duration = (Date.parse(promo.endsOn) - start) / dayMs + 1;
  const elapsedDays = (Date.parse(today) - start) / dayMs;
  if (!Number.isSafeInteger(duration) || duration < 1 || !Number.isSafeInteger(elapsedDays))
    return promo;

  // Repeat the original period so reloads and separate tabs agree on the dates.
  const shift = Math.floor(elapsedDays / duration) * duration;
  return {
    ...promo,
    startsOn: dateAfter(promo.startsOn, shift),
    endsOn: dateAfter(promo.endsOn, shift),
  };
}

const shortDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const fullDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const rupiahFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function formatDate(date: string, long = false) {
  return (long ? fullDate : shortDate).format(new Date(`${date}T12:00:00Z`));
}

export function formatRupiah(value: number) {
  return `Rp${rupiahFormat.format(value)}`;
}

export function serviceLabel(service: ServiceMode) {
  return service === "Semua pesanan" ? "Di tempat atau bawa pulang" : service;
}

function scheduleLabel(schedule: PromoSchedule | undefined) {
  if (!schedule) return "Sepanjang hari";

  const days = weekdays.filter((day) => schedule.days.includes(day));
  const first = days[0];
  const last = days[days.length - 1];
  let dayLabel = days.map((day) => day.slice(0, 3)).join(", ");
  if (days.length === weekdays.length) dayLabel = "Setiap hari";
  else if (days.length === 1) dayLabel = first;
  else if (weekdays.indexOf(last) - weekdays.indexOf(first) === days.length - 1)
    dayLabel = `${first}–${last}`;

  const startsAt = schedule.startsAt.replace(":", ".");
  const endsAt = schedule.endsAt.replace(":", ".");
  const overnight = schedule.endsAt < schedule.startsAt ? " (hari berikutnya)" : "";
  return `${dayLabel} · ${startsAt}–${endsAt} WIB${overnight}`;
}

export function promotionRules(promo: Promotion) {
  const start = new Date(`${promo.startsOn}T12:00:00Z`);
  const end = new Date(`${promo.endsOn}T12:00:00Z`);
  return [
    {
      label: "Periode",
      value: fullDate.formatRange(start, end),
    },
    { label: "Hari & jam", value: scheduleLabel(promo.schedule) },
    { label: "Cara pesan", value: serviceLabel(promo.service) },
    {
      label: "Minimum belanja",
      value: promo.minimumSpend ? formatRupiah(promo.minimumSpend) : "Tanpa minimum",
    },
  ];
}

export function offerLabel(offer: Offer) {
  switch (offer.kind) {
    case "bogo":
      return `Beli ${offer.buy} Gratis ${offer.free}`;
    case "percentage":
      return `Diskon ${offer.value}%`;
    case "discount":
      return `Potongan ${formatRupiah(offer.value)}`;
    case "bundle":
      return `Paket ${formatRupiah(offer.value)}`;
  }
}

export function visibleStatus(promo: Promotion, today: string): VisibleStatus {
  if (promo.status === "draft") return "Draf";
  if (promo.endsOn < today) return "Berakhir";
  if (promo.status === "paused") return "Dijeda";
  if (promo.startsOn > today) return "Terjadwal";
  return "Tayang";
}

export function isPromoUsableAt(promo: Promotion, timestamp: number) {
  const now = new Date(timestamp);
  const today = dateInIndonesia(now);
  if (visibleStatus(promo, today) !== "Tayang") return false;
  const schedule = promo.schedule;
  if (!schedule) return true;

  const { days, startsAt, endsAt } = schedule;
  if (!startsAt || !endsAt || startsAt === endsAt) return false;

  const time = indonesiaTime.format(now);
  const overnight = endsAt < startsAt;
  const afterMidnight = overnight && time < endsAt;
  if (!afterMidnight && (time < startsAt || (!overnight && time >= endsAt))) return false;

  const scheduleDate = afterMidnight ? dateAfter(today, -1) : today;
  if (scheduleDate < promo.startsOn) return false;
  const weekdayIndex = (new Date(`${scheduleDate}T12:00:00Z`).getUTCDay() + 6) % 7;
  return days.includes(weekdays[weekdayIndex]);
}

export function getCity(id: string | null | undefined) {
  return cities.find((city) => city.id === id);
}

export function getMerchant(id: string) {
  return merchants.find((merchant) => merchant.id === id);
}

export function getBranches(promo: Pick<Promotion, "branchIds" | "merchantId">, city?: CityId) {
  return (getMerchant(promo.merchantId)?.branches ?? []).filter(
    (branch) => promo.branchIds.includes(branch.id) && (!city || branch.city === city),
  );
}

export function branchAddress(branch: Branch) {
  return `${branch.street}, ${branch.area}, ${getCity(branch.city)?.name}`;
}

export function formatBranchCount(count: number) {
  return `${count} cabang`;
}

export function promoHref(id: string, city?: CityId) {
  return `/promo/?id=${encodeURIComponent(id)}${city ? `&kota=${city}` : ""}`;
}

export function photoPath(photo: PhotoId) {
  return `/kuliner/${photo}.webp`;
}

export function createSeedPromotions(today: string): Promotion[] {
  const common = {
    status: "published",
    service: "Makan di tempat",
    audience: "public",
    autoRenewPeriod: true,
  } as const;

  return [
    {
      ...common,
      id: "kopi-sore-aren",
      merchantId: "kopi-sore",
      product: "Es Kopi Susu Aren",
      photo: "kopi",
      category: "kopi",
      offer: { kind: "bogo", buy: 1, free: 1 },
      branchIds: ["sore-tunjungan", "sore-darmo", "sore-waru"],
      startsOn: dateAfter(today, -2),
      endsOn: dateAfter(today, 6),
      featured: true,
      schedule: { days: [...weekdays], startsAt: "14:00", endsAt: "18:00" },
      terms: "Berlaku untuk Es Kopi Susu Aren ukuran reguler.",
    },
    {
      ...common,
      id: "ayam-rame-geprek",
      merchantId: "ayam-rame",
      product: "Paket Ayam Geprek",
      photo: "ayam",
      category: "makanan",
      offer: { kind: "bundle", value: 29000 },
      branchIds: ["rame-keputih", "rame-gedangan"],
      startsOn: dateAfter(today, -3),
      endsOn: dateAfter(today, 4),
      terms: "Paket berisi ayam geprek, nasi, dan es teh. Pilih tingkat pedas saat memesan.",
    },
    {
      ...common,
      id: "donat-kawan-glaze",
      merchantId: "donat-kawan",
      product: "Donat Glaze Mix",
      photo: "donat",
      category: "dessert",
      offer: { kind: "percentage", value: 25 },
      branchIds: ["kawan-manyar", "kawan-sukajadi"],
      audience: "member",
      service: "Semua pesanan",
      startsOn: dateAfter(today, -4),
      endsOn: dateAfter(today, 11),
      terms: "Diskon untuk satu kotak isi enam. Pilihan rasa mengikuti stok outlet.",
    },
    {
      ...common,
      id: "temu-matcha-oat",
      merchantId: "temu-matcha",
      product: "Matcha Oat Latte",
      photo: "matcha",
      category: "minuman",
      offer: { kind: "discount", value: 10000 },
      branchIds: ["temu-kertajaya", "temu-cikajang"],
      service: "Semua pesanan",
      minimumSpend: 40000,
      startsOn: dateAfter(today, -5),
      endsOn: dateAfter(today, 5),
      terms: "Potongan berlaku untuk Matcha Oat Latte ukuran reguler.",
    },
    {
      ...common,
      id: "smash-gang-paket",
      merchantId: "smash-gang",
      product: "Smash Burger & Kentang",
      photo: "burger",
      category: "makanan",
      offer: { kind: "bundle", value: 49000 },
      branchIds: ["smash-wiyung", "smash-tebet"],
      startsOn: dateAfter(today, -6),
      endsOn: dateAfter(today, 8),
      terms: "Satu smash burger dengan kentang goreng. Tambahan topping mengikuti harga outlet.",
    },
    {
      ...common,
      id: "teh-lagi-peach",
      merchantId: "teh-lagi",
      product: "Peach Iced Tea",
      photo: "tea",
      category: "minuman",
      offer: { kind: "bogo", buy: 2, free: 1 },
      branchIds: ["teh-rungkut", "teh-taman"],
      service: "Bawa pulang",
      startsOn: dateAfter(today, -7),
      endsOn: dateAfter(today, 3),
      terms: "Minuman gratis memakai ukuran dan varian yang sama.",
    },
    {
      ...common,
      id: "kopi-sore-pandan",
      merchantId: "kopi-sore",
      product: "Es Kopi Susu Pandan",
      photo: "kopi",
      category: "kopi",
      offer: { kind: "percentage", value: 20 },
      branchIds: ["sore-dago"],
      audience: "member",
      service: "Semua pesanan",
      startsOn: dateAfter(today, -4),
      endsOn: dateAfter(today, 9),
      terms: "Berlaku untuk Es Kopi Susu Pandan ukuran reguler.",
    },
  ];
}
