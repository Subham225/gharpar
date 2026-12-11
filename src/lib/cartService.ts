import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { CartItem, CategoryId } from '../types';

function sanitizeString(input: string, maxLen: number): string {
  return input.trim().slice(0, maxLen);
}

function makeItemId(serviceId: string, selectedOptions: string[]): string {
  const raw = `${serviceId}-${selectedOptions.join('-') || 'std'}`
    .toLowerCase()
    .replace(/[^a-z0-9_\-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
  const hashSuffix = Math.abs(
    Array.from(selectedOptions.join('|')).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
  ).toString(36);
  return `${raw}-${hashSuffix}`.slice(0, 120);
}

export async function ensureDeviceCartDoc(deviceId: string, city: string): Promise<void> {
  const cartDocPath = `deviceCarts/${deviceId}`;
  const cartRef = doc(db, 'deviceCarts', deviceId);
  try {
    const snap = await getDoc(cartRef);
    if (!snap.exists()) {
      await setDoc(cartRef, {
        deviceId,
        city: sanitizeString(city || 'Kolkata', 60),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (snap.data()?.city !== city && city.trim().length >= 2) {
      await updateDoc(cartRef, {
        city: sanitizeString(city, 60),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, cartDocPath);
  }
}

export function subscribeDeviceCartItems(
  deviceId: string,
  onItems: (items: CartItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const itemsPath = `deviceCarts/${deviceId}/items`;
  const q = query(
    collection(db, 'deviceCarts', deviceId, 'items'),
    orderBy('updatedAt', 'desc'),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CartItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          serviceId: String(data.serviceId || ''),
          serviceTitle: String(data.serviceTitle || ''),
          categoryId: (data.categoryId as CategoryId) || 'gardening',
          categoryName: String(data.categoryName || ''),
          basePrice: Number(data.basePrice || 0),
          calculatedPrice: Number(data.calculatedPrice || 0),
          priceSuffix: String(data.priceSuffix || ''),
          quantity: Number(data.quantity || 1),
          selectedOptions: Array.isArray(data.selectedOptions) ? data.selectedOptions.map(String) : [],
          locality: String(data.locality || ''),
          preferredSlot: String(data.preferredSlot || ''),
          notes: String(data.notes || ''),
        };
      });
      onItems(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, itemsPath);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export interface SaveToCartPayload {
  serviceId: string;
  serviceTitle: string;
  categoryId: CategoryId;
  categoryName: string;
  basePrice: number;
  calculatedPrice: number;
  priceSuffix: string;
  quantity?: number;
  selectedOptions: string[];
  locality: string;
  preferredSlot: string;
  notes: string;
  city?: string;
}

export async function saveServiceToCart(deviceId: string, payload: SaveToCartPayload): Promise<string> {
  await ensureDeviceCartDoc(deviceId, payload.city || 'Kolkata');

  const safeOptions = payload.selectedOptions
    .slice(0, 10)
    .map((opt) => sanitizeString(opt, 140))
    .filter(Boolean);

  const itemId = makeItemId(payload.serviceId, safeOptions);
  const itemPath = `deviceCarts/${deviceId}/items/${itemId}`;
  const itemRef = doc(db, 'deviceCarts', deviceId, 'items', itemId);

  try {
    const existingSnap = await getDoc(itemRef);
    const boundedPrice = Math.min(Math.max(Number(payload.calculatedPrice) || 0, 0), 5000000);
    const boundedBase = Math.min(Math.max(Number(payload.basePrice) || 0, 0), 5000000);
    const addQty = Math.min(Math.max(Number(payload.quantity) || 1, 1), 50);

    if (existingSnap.exists()) {
      const currentQty = Number(existingSnap.data()?.quantity || 1);
      const nextQty = Math.min(currentQty + addQty, 50);
      await updateDoc(itemRef, {
        selectedOptions: safeOptions,
        calculatedPrice: boundedPrice,
        quantity: nextQty,
        locality: sanitizeString(payload.locality || 'Kolkata', 80),
        preferredSlot: sanitizeString(payload.preferredSlot || 'Morning (9 AM - 12 PM)', 60),
        notes: sanitizeString(payload.notes || '', 300),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(itemRef, {
        serviceId: sanitizeString(payload.serviceId, 64),
        serviceTitle: sanitizeString(payload.serviceTitle, 120),
        categoryId: payload.categoryId,
        categoryName: sanitizeString(payload.categoryName, 80),
        basePrice: boundedBase,
        calculatedPrice: boundedPrice,
        priceSuffix: sanitizeString(payload.priceSuffix || 'session', 80),
        quantity: addQty,
        selectedOptions: safeOptions,
        locality: sanitizeString(payload.locality || 'Kolkata', 80),
        preferredSlot: sanitizeString(payload.preferredSlot || 'Morning (9 AM - 12 PM)', 60),
        notes: sanitizeString(payload.notes || '', 300),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return itemId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, itemPath);
  }
}

export async function updateCartItemQty(deviceId: string, itemId: string, newQty: number): Promise<void> {
  const itemPath = `deviceCarts/${deviceId}/items/${itemId}`;
  const itemRef = doc(db, 'deviceCarts', deviceId, 'items', itemId);
  try {
    if (newQty <= 0) {
      await deleteDoc(itemRef);
    } else {
      const clamped = Math.min(Math.max(Math.round(newQty), 1), 50);
      await updateDoc(itemRef, {
        quantity: clamped,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, itemPath);
  }
}

export async function removeCartItem(deviceId: string, itemId: string): Promise<void> {
  const itemPath = `deviceCarts/${deviceId}/items/${itemId}`;
  const itemRef = doc(db, 'deviceCarts', deviceId, 'items', itemId);
  try {
    await deleteDoc(itemRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, itemPath);
  }
}

export async function clearCart(deviceId: string, items: CartItem[]): Promise<void> {
  if (items.length === 0) return;
  const itemsPath = `deviceCarts/${deviceId}/items`;
  try {
    const batch = writeBatch(db);
    items.forEach((item) => {
      batch.delete(doc(db, 'deviceCarts', deviceId, 'items', item.id));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, itemsPath);
  }
}
