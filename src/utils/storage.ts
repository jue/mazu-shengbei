import { SeriousRecord, SeriousDailyState } from '../types';
import { getTraditionalLunarTime } from './lunar';

const KEY_ACTIVE_SKIN = 'mazu_active_skin_id';
const KEY_OWNED_SKINS = 'mazu_owned_skin_ids';
const KEY_SERIOUS_DAILY = 'mazu_serious_daily_state';
const KEY_SERIOUS_RECORDS = 'mazu_serious_records';

// Active Skin Management
export function getActiveSkinId(): string {
  try {
    return localStorage.getItem(KEY_ACTIVE_SKIN) || 'default_wood';
  } catch {
    return 'default_wood';
  }
}

export function setActiveSkinId(skinId: string): void {
  try {
    localStorage.setItem(KEY_ACTIVE_SKIN, skinId);
  } catch (e) {
    console.error('Failed to save active skin:', e);
  }
}

// Owned Skins Management
export function getOwnedSkinIds(): string[] {
  try {
    const raw = localStorage.getItem(KEY_OWNED_SKINS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  return ['default_wood', 'celadon_ceramic'];
}

export function setOwnedSkinIds(skinIds: string[]): void {
  try {
    localStorage.setItem(KEY_OWNED_SKINS, JSON.stringify(skinIds));
  } catch (e) {
    console.error('Failed to save owned skins:', e);
  }
}

// Serious Daily Limit & Lock Management
function getTodayDateStr(): string {
  const now = new Date();
  const pad = (n: number) => (n < 10 ? '0' + n : '' + n);
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function getSeriousDailyState(): SeriousDailyState {
  const today = getTodayDateStr();
  const defaultState: SeriousDailyState = {
    dateStr: today,
    count: 0,
    isLocked: false,
  };

  try {
    const raw = localStorage.getItem(KEY_SERIOUS_DAILY);
    if (!raw) return defaultState;

    const parsed: SeriousDailyState = JSON.parse(raw);

    // If date changed, reset for new day
    if (parsed.dateStr !== today) {
      // Check if lockedUntil timestamp is past
      if (parsed.lockedUntil && Date.now() < parsed.lockedUntil) {
        return {
          dateStr: today,
          count: parsed.count,
          isLocked: true,
          lockedUntil: parsed.lockedUntil,
        };
      }
      return defaultState;
    }

    // Same date, check if lockedUntil has expired
    if (parsed.isLocked && parsed.lockedUntil && Date.now() >= parsed.lockedUntil) {
      return {
        ...parsed,
        isLocked: false,
        lockedUntil: undefined,
      };
    }

    return parsed;
  } catch {
    return defaultState;
  }
}

export function incrementSeriousDailyCount(): SeriousDailyState {
  const current = getSeriousDailyState();
  const updated: SeriousDailyState = {
    ...current,
    count: Math.min(3, current.count + 1),
  };

  try {
    localStorage.setItem(KEY_SERIOUS_DAILY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save daily count:', e);
  }
  return updated;
}

export function lockSeriousModeUntilMidnight(): SeriousDailyState {
  const current = getSeriousDailyState();
  // Calculate midnight timestamp for next day 00:00:01
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 1, 0);

  const updated: SeriousDailyState = {
    ...current,
    isLocked: true,
    lockedUntil: tomorrow.getTime(),
  };

  try {
    localStorage.setItem(KEY_SERIOUS_DAILY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to lock serious mode:', e);
  }
  return updated;
}

// Serious Records Management (24h retention)
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export function getSeriousRecords(): SeriousRecord[] {
  try {
    const raw = localStorage.getItem(KEY_SERIOUS_RECORDS);
    if (!raw) return [];

    const parsed: SeriousRecord[] = JSON.parse(raw);
    const now = Date.now();

    // Filter records created within last 24 hours
    const validRecords = parsed.filter(rec => now - rec.timestamp < TWENTY_FOUR_HOURS_MS);

    // If any expired records were filtered, update storage
    if (validRecords.length !== parsed.length) {
      localStorage.setItem(KEY_SERIOUS_RECORDS, JSON.stringify(validRecords));
    }

    return validRecords.sort((a, b) => b.timestamp - a.timestamp); // newest first
  } catch {
    return [];
  }
}

export function addSeriousRecord(record: Omit<SeriousRecord, 'id' | 'timestamp' | 'lunarTime'>): SeriousRecord {
  const existing = getSeriousRecords();
  const now = Date.now();
  const newRecord: SeriousRecord = {
    ...record,
    id: 'rec_' + now + '_' + Math.random().toString(36).substring(2, 7),
    timestamp: now,
    lunarTime: getTraditionalLunarTime(new Date(now)),
  };

  const updated = [newRecord, ...existing];
  try {
    localStorage.setItem(KEY_SERIOUS_RECORDS, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save record:', e);
  }
  return newRecord;
}

export function deleteSeriousRecord(id: string): void {
  const existing = getSeriousRecords();
  const updated = existing.filter(rec => rec.id !== id);
  try {
    localStorage.setItem(KEY_SERIOUS_RECORDS, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to delete record:', e);
  }
}
