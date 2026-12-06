import { get, set } from 'idb-keyval';
import { SAMPLE_CLOTHES } from '../data/sampleClothes';

const CLOSET_DB_KEY = 'digital_closet_items_v1';
const REMOVEBG_KEY_STORAGE = 'digital_closet_removebg_api_key';

export async function loadClothes() {
  try {
    const stored = await get(CLOSET_DB_KEY);
    if (Array.isArray(stored)) {
      return stored;
    }
    // 최초 실행 시 샘플 데이터 저장 후 반환
    await set(CLOSET_DB_KEY, SAMPLE_CLOTHES);
    return SAMPLE_CLOTHES;
  } catch (error) {
    console.error('IndexedDB 불러오기 실패:', error);
    return SAMPLE_CLOTHES;
  }
}

export async function saveClothes(items) {
  try {
    await set(CLOSET_DB_KEY, items);
  } catch (error) {
    console.error('IndexedDB 저장 실패:', error);
    throw error;
  }
}

export async function resetSampleClothes() {
  await set(CLOSET_DB_KEY, SAMPLE_CLOTHES);
  return SAMPLE_CLOTHES;
}

export function getRemoveBgApiKey() {
  try {
    return localStorage.getItem(REMOVEBG_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setRemoveBgApiKey(apiKey) {
  try {
    const trimmed = (apiKey || '').trim();
    if (trimmed) {
      localStorage.setItem(REMOVEBG_KEY_STORAGE, trimmed);
    } else {
      localStorage.removeItem(REMOVEBG_KEY_STORAGE);
    }
  } catch (error) {
    console.error('API 키 저장 실패:', error);
  }
}