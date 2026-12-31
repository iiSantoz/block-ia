import type { Project } from './types';
const P = 'blocai:', read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(P + k); return v === null ? d : (JSON.parse(v) as T); } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(P + k, JSON.stringify(v)); return true; } catch { return false; } };
export interface Settings { key: string; model: string; night: boolean | null; /** números nas pilastras do passo a passo */ numbers: boolean }
export const loadSettings = (): Settings => ({ key: '', model: '', night: null, numbers: true, ...read<Partial<Settings>>('ajustes', {}) });
export const saveSettings = (s: Settings) => write('ajustes', s);
export const loadProjects = () => read<Project[]>('projetos', []);
export const saveProject = (p: Project) => write('projetos', [p, ...loadProjects().filter(q => q.id !== p.id)]);
export const removeProject = (id: string) => write('projetos', loadProjects().filter(p => p.id !== id));
export const loadDone = (id: string) => read<number[]>('feitas:' + id, []);
export const saveDone = (id: string, d: number[]) => write('feitas:' + id, d);

const db = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open('blocai', 1); r.onupgradeneeded = () => r.result.createObjectStore('texturas'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async <T,>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) => { const d = await db(); return new Promise<T>((ok, no) => { const r = f(d.transaction('texturas', mode).objectStore('texturas')); r.onsuccess = () => { ok(r.result); d.close(); }; r.onerror = () => no(r.error); }); };
export const loadTextures = () => tx<Map<string, Blob> | undefined>('readonly', s => s.get('jar')).catch(() => undefined);
/** de onde vieram as texturas: 'proprias', 'arquivo' (escolhido em Ajustes) ou a versão do jogo instalado */
export const texturesFrom = () => read<string | null>('texturas-de', null);
export const saveTextures = (m: Map<string, Blob>, from = 'arquivo') => { write('texturas-de', from); return tx('readwrite', s => s.put(m, 'jar')); };
export const clearTextures = () => { write('texturas-de', 'proprias'); return tx('readwrite', s => s.delete('jar')); };
