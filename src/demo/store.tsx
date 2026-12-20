"use client";

import { createContext, type ReactNode, useContext, useState, useSyncExternalStore } from "react";
import {
  type CityId,
  createSeedPromotions,
  dateInIndonesia,
  defaultCity,
  getCity,
  type Promotion,
  renewSamplePeriod,
} from "./data";

interface DemoData {
  city: CityId;
  member: boolean;
  favorites: string[];
  promos: Promotion[];
}

type Snapshot = DemoData & { today: string; now: number | null };

const storageKey = "ruwang-promosi-demo-v1";
const changeEvent = "ruwang-promosi-demo-updated";
const storageSuffix = "-promosi-demo-v1";
const minuteMs = 60_000;

function initialData(today: string): DemoData {
  return { city: defaultCity, member: false, favorites: [], promos: createSeedPromotions(today) };
}

function sampleDateOffset(promo: Promotion, sample: Promotion | undefined) {
  if (!sample) return undefined;
  const offset = Date.parse(promo.startsOn) - Date.parse(sample.startsOn);
  return Number.isFinite(offset) && Date.parse(promo.endsOn) - Date.parse(sample.endsOn) === offset
    ? offset
    : undefined;
}

function normalizeStoredPromos(promos: Promotion[], samples: Promotion[]) {
  // Older snapshots have no renewal flag. Their original samples share a date offset.
  const offsets = new Map<number, number>();
  for (const promo of promos) {
    if (typeof promo.autoRenewPeriod === "boolean") continue;
    const offset = sampleDateOffset(
      promo,
      samples.find((sample) => sample.id === promo.id),
    );
    if (offset !== undefined) offsets.set(offset, (offsets.get(offset) ?? 0) + 1);
  }
  const [mostCommon, runnerUp] = [...offsets].sort((a, b) => b[1] - a[1]);
  const originalOffset =
    mostCommon && (!runnerUp || mostCommon[1] > runnerUp[1]) ? mostCommon[0] : undefined;

  return promos.map((promo): Promotion => {
    const sample = samples.find((entry) => entry.id === promo.id);
    const hasAudience = promo.audience === "public" || promo.audience === "member";
    const autoRenewPeriod =
      typeof promo.autoRenewPeriod === "boolean"
        ? promo.autoRenewPeriod
        : originalOffset !== undefined && sampleDateOffset(promo, sample) === originalOffset;
    const oldSample =
      sample &&
      promo.product === sample.product &&
      promo.autoRenewPeriod === undefined &&
      (!hasAudience || promo.terms === `${sample.terms} Tunjukkan promo sebelum memesan.`);

    return {
      ...promo,
      audience: hasAudience ? promo.audience : (sample?.audience ?? "public"),
      autoRenewPeriod,
      schedule: promo.schedule ?? (oldSample ? sample.schedule : undefined),
    };
  });
}

function refreshSamplePeriods(promos: Promotion[], today: string) {
  return promos.map((promo) => renewSamplePeriod(promo, today));
}

function decodeStoredData(raw: string | null): DemoData | undefined {
  if (raw) {
    try {
      const data = JSON.parse(raw) as Partial<DemoData> | null;
      if (
        data &&
        getCity(data.city) &&
        typeof data.member === "boolean" &&
        Array.isArray(data.favorites) &&
        data.favorites.every((favorite) => typeof favorite === "string") &&
        Array.isArray(data.promos) &&
        data.promos.every(
          (promo) =>
            promo && typeof promo.id === "string" && promo.offer && Array.isArray(promo.branchIds),
        )
      ) {
        return data as DemoData;
      }
    } catch {
      // An unreadable demo snapshot can be replaced with the sample catalogue.
    }
  }

  return undefined;
}

function parseData(raw: string | null, today: string): DemoData {
  const data = decodeStoredData(raw);
  if (data) {
    try {
      const samples = createSeedPromotions(today);
      return {
        ...data,
        promos: refreshSamplePeriods(normalizeStoredPromos(data.promos, samples), today),
      };
    } catch {
      // An invalid stored promotion can be replaced with the sample catalogue.
    }
  }
  return initialData(today);
}

function findPreviousSnapshot(storage: Storage, today: string) {
  const samples = createSeedPromotions(today);
  let previous: { key: string; raw: string } | undefined;

  // A previous brand used this version of the demo schema. Check the catalogue
  // identifiers as well as the key suffix before moving a browser's data.
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    if (!key?.endsWith(storageSuffix) || key === storageKey) continue;
    const raw = storage.getItem(key);
    const data = decodeStoredData(raw);
    if (
      !raw ||
      !data ||
      !samples.every((sample) => data.promos.some((promo) => promo.id === sample.id))
    )
      continue;

    // Leave competing snapshots intact when the source cannot be identified uniquely.
    if (previous) return undefined;
    previous = { key, raw };
  }
  return previous;
}

function createStore(initialToday: string) {
  const serverSnapshot: Snapshot = { ...initialData(initialToday), today: initialToday, now: null };
  let snapshot = serverSnapshot;
  let lastRaw: string | null | undefined;
  let memoryOnly = false;
  const listeners = new Set<() => void>();
  let clockTimer: number | undefined;

  function read(): Snapshot {
    const now = Math.floor(Date.now() / minuteMs) * minuteMs;
    const today = dateInIndonesia(new Date(now));
    if (!memoryOnly) {
      try {
        const storage = window.localStorage;
        let raw = storage.getItem(storageKey);
        if (raw === null && lastRaw === undefined) {
          const previous = findPreviousSnapshot(storage, today);
          if (previous) {
            // Another open tab may have already moved the data.
            raw = storage.getItem(storageKey);
            if (raw === null) {
              raw = previous.raw;
              try {
                storage.setItem(storageKey, raw);
              } catch {
                memoryOnly = true;
              }
              if (!memoryOnly) {
                try {
                  storage.removeItem(previous.key);
                } catch {
                  // The new snapshot is saved; an inaccessible old key can be retained.
                }
              }
            }
          }
        }
        if (raw !== lastRaw) {
          lastRaw = raw;
          snapshot = { ...parseData(raw, today), today, now };
        }
      } catch {
        memoryOnly = true;
      }
    }

    if (snapshot.today !== today) {
      snapshot = { ...snapshot, promos: refreshSamplePeriods(snapshot.promos, today), today, now };
    } else if (snapshot.now !== now) {
      snapshot = { ...snapshot, now };
    }
    return snapshot;
  }

  function notifyListeners() {
    for (const listener of listeners) listener();
  }

  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) notifyListeners();
  }

  function scheduleClock() {
    window.clearTimeout(clockTimer);
    clockTimer = window.setTimeout(refreshClock, minuteMs - (Date.now() % minuteMs));
  }

  function refreshClock() {
    scheduleClock();
    notifyListeners();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (listeners.size === 1) {
      window.addEventListener(changeEvent, notifyListeners);
      window.addEventListener("storage", onStorage);
      window.addEventListener("focus", refreshClock);
      document.addEventListener("visibilitychange", refreshClock);
      scheduleClock();
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) {
        window.removeEventListener(changeEvent, notifyListeners);
        window.removeEventListener("storage", onStorage);
        window.removeEventListener("focus", refreshClock);
        document.removeEventListener("visibilitychange", refreshClock);
        window.clearTimeout(clockTimer);
        clockTimer = undefined;
      }
    };
  }

  function update(change: (data: DemoData) => DemoData) {
    const current = read();
    const changed = change({
      city: current.city,
      member: current.member,
      favorites: current.favorites,
      promos: current.promos,
    });
    const next = { ...changed, promos: refreshSamplePeriods(changed.promos, current.today) };
    snapshot = { ...next, today: current.today, now: current.now };
    if (!memoryOnly) {
      try {
        lastRaw = JSON.stringify(next);
        window.localStorage.setItem(storageKey, lastRaw);
      } catch {
        memoryOnly = true;
      }
    }
    window.dispatchEvent(new Event(changeEvent));
  }

  return {
    read,
    server: () => serverSnapshot,
    subscribe,
    selectCity: (city: CityId) => update((data) => ({ ...data, city })),
    setMember: (member: boolean) => update((data) => ({ ...data, member })),
    toggleFavorite: (id: string) =>
      update((data) => ({
        ...data,
        favorites: data.favorites.includes(id)
          ? data.favorites.filter((favorite) => favorite !== id)
          : [...data.favorites, id],
      })),
    savePromotion: (promo: Promotion) =>
      update((data) => ({
        ...data,
        promos: data.promos.some((existing) => existing.id === promo.id)
          ? data.promos.map((existing) => (existing.id === promo.id ? promo : existing))
          : [promo, ...data.promos],
      })),
  };
}

const DemoContext = createContext<ReturnType<typeof createStore> | null>(null);

export function DemoProvider({
  children,
  initialToday,
}: {
  children: ReactNode;
  initialToday: string;
}) {
  const [store] = useState(() => createStore(initialToday));
  return <DemoContext.Provider value={store}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const store = useContext(DemoContext);
  if (!store) throw new Error("DemoProvider belum dipasang.");
  const snapshot = useSyncExternalStore(store.subscribe, store.read, store.server);
  return { ...snapshot, store };
}
