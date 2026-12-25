import { useCallback, useEffect, useRef, useState } from 'react';
import { MemoryEntry } from './types/christmas';
import { DEFAULT_MEMORIES } from './config/christmasConfig';

const url = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '') || 'https://dovhlotkmnjdohtlhosv.supabase.co';
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_3cVS42yIPDhtZ-cEvuGvjA_1p1QA_s0';
const linkKey = 'noel_album_link';
function readAlbum() {
  const fragment = new URLSearchParams(location.hash.slice(1)).get('album');
  if (fragment) return fragment;
  try { return localStorage.getItem(linkKey); } catch { return null; }
}
const album = readAlbum();
export const albumLink = album ? location.origin + location.pathname + '#album=' + encodeURIComponent(album) : '';
const enabled = Boolean(url && key && album);
const legacyKey = 'noel_eternel_memories_v2';
const cacheKey = enabled ? legacyKey + ':' + album : legacyKey;

type Cached = MemoryEntry & { pending?: boolean };

function normalize(value: unknown): Cached[] {
  if (!Array.isArray(value)) return [];
  return DEFAULT_MEMORIES.flatMap(base => {
    const entry = value.find(item => item?.year === base.year);
    if (!entry || !['id','title','dateLabel','location','note','imageSrc'].every(k => typeof entry[k] === 'string')) return [];
    const imageSrc = entry.imageSrc === '/assets/couple-memory.jpg' ? base.imageSrc : entry.imageSrc;
    if (imageSrc !== base.imageSrc && !imageSrc.startsWith('data:image/jpeg;base64,')) return [];
    const extraImages = base.imageSrc && imageSrc !== base.imageSrc
      ? [base.imageSrc, ...(base.extraImages ?? [])] : base.extraImages;
    return [{ ...entry, imageSrc, extraImages }];
  });
}

function load(): Cached[] {
  try {
    const saved = localStorage.getItem(cacheKey) ?? localStorage.getItem(legacyKey);
    const entries = normalize(JSON.parse(saved ?? '[]'));
    return DEFAULT_MEMORIES.map(base => entries.find(m => m.year === base.year) ?? base);
  } catch {
    return DEFAULT_MEMORIES;
  }
}

async function request(change?: Cached, seed = false) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url + '/rest/v1/rpc/noel_memories', {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ album_key: album, change: change && { ...change, pending: undefined }, seed }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('Sync failed');
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

export function useMemories(active: boolean) {
  const [memories, setMemories] = useState<Cached[]>(load);
  const current = useRef(memories);
  const [storageFailed, setStorageFailed] = useState(false);
  const [status, setStatus] = useState('');
  const queue = useRef(Promise.resolve());

  function update(next: Cached[]) {
    current.current = next;
    setMemories(next);
    try {
      localStorage.setItem(cacheKey, JSON.stringify(next));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }

  const sync = useCallback(() => {
    if (!enabled) return;
    setStatus('Đang đồng bộ…');
    queue.current = queue.current.then(async () => {
      for (const entry of current.current.filter(m => m.pending)) {
        await request(entry);
        update(current.current.map(m => m === entry ? { ...entry, pending: false } : m));
      }
      const remote = normalize(await request());
      try { localStorage.setItem(linkKey, album!); } catch { /* Use the URL for this visit. */ }
      for (const entry of current.current) {
        if (entry.isUserAdded && !entry.pending && !remote.some(m => m.year === entry.year)) {
          await request(entry, true);
        }
      }
      update(current.current.map(m => m.pending ? m : remote.find(r => r.year === m.year) ?? m));
      if (!current.current.some(m => m.pending)) setStatus('Đã đồng bộ');
    }).catch(() => setStatus('Chưa đồng bộ'));
  }, []);

  useEffect(() => {
    if (!enabled || !active) return;
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('focus', sync);
    };
  }, [active, sync]);

  function save(entry: MemoryEntry) {
    update(current.current.map(m => m.year === entry.year ? { ...entry, pending: enabled } : m));
    sync();
  }

  return {
    memories, save, sync, storageFailed,
    status: enabled ? status : 'Chỉ lưu trên thiết bị này',
    reset: () => { update(DEFAULT_MEMORIES); sync(); },
  };
}
