import { localStore } from '@/api/localStore';
export async function ensureDemoHome() { return localStore.loadHome(); }
