import { CategoryId, Enquiry, Offer, Product, StoreInfo } from '../types/store';
import {
  INITIAL_OFFERS,
  INITIAL_PRODUCTS,
  INITIAL_STORE_INFO,
  STORE_IMAGES,
} from '../data/initialData';

const STORAGE_KEYS = {
  products: 'sbb_products_v1',
  offers: 'sbb_offers_v1',
  enquiries: 'sbb_enquiries_v1',
  storeInfo: 'sbb_store_info_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadProducts(): Product[] {
  const data = safeRead<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS);
  return Array.isArray(data) && data.length > 0 ? data : INITIAL_PRODUCTS;
}

export function saveProducts(products: Product[]): void {
  safeWrite(STORAGE_KEYS.products, products);
}

export function loadOffers(): Offer[] {
  const data = safeRead<Offer[]>(STORAGE_KEYS.offers, INITIAL_OFFERS);
  return Array.isArray(data) ? data : INITIAL_OFFERS;
}

export function saveOffers(offers: Offer[]): void {
  safeWrite(STORAGE_KEYS.offers, offers);
}

export function loadEnquiries(): Enquiry[] {
  const data = safeRead<Enquiry[]>(STORAGE_KEYS.enquiries, []);
  return Array.isArray(data) ? data : [];
}

export function saveEnquiries(enquiries: Enquiry[]): void {
  safeWrite(STORAGE_KEYS.enquiries, enquiries);
}

export function loadStoreInfo(): StoreInfo {
  const data = safeRead<Partial<StoreInfo>>(STORAGE_KEYS.storeInfo, INITIAL_STORE_INFO);
  const merged = { ...INITIAL_STORE_INFO, ...data };
  let changed = false;
  if (
    merged.addressLine1 === 'Main Market Road' &&
    merged.addressLine2 === 'Near Town Center'
  ) {
    merged.addressLine1 = INITIAL_STORE_INFO.addressLine1;
    merged.addressLine2 = INITIAL_STORE_INFO.addressLine2;
    changed = true;
  }
  if (merged.yearsInBusiness === '25+') {
    merged.yearsInBusiness = INITIAL_STORE_INFO.yearsInBusiness;
    changed = true;
  }
  if (merged.email === 'sribalajibooks.kmr@example.com') {
    merged.email = INITIAL_STORE_INFO.email;
    changed = true;
  }
  if (merged.openingHours === 'Mon – Sun: 9:00 AM – 9:00 PM') {
    merged.openingHours = INITIAL_STORE_INFO.openingHours;
    changed = true;
  }
  if (changed) {
    safeWrite(STORAGE_KEYS.storeInfo, merged);
  }
  return merged;
}

export function saveStoreInfo(info: StoreInfo): void {
  safeWrite(STORAGE_KEYS.storeInfo, info);
}

export function resetAllData(): {
  products: Product[];
  offers: Offer[];
  storeInfo: StoreInfo;
} {
  saveProducts(INITIAL_PRODUCTS);
  saveOffers(INITIAL_OFFERS);
  saveStoreInfo(INITIAL_STORE_INFO);
  return {
    products: INITIAL_PRODUCTS,
    offers: INITIAL_OFFERS,
    storeInfo: INITIAL_STORE_INFO,
  };
}

export function formatPrice(price: number | null): string {
  if (price === null || Number.isNaN(price) || price <= 0) {
    return 'Price on request';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const cleanDigits = whatsappNumber.replace(/\D/g, '');
  const fullNumber = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`;
}

export function buildPhoneUrl(phone: string): string {
  const cleanDigits = phone.replace(/\D/g, '');
  const fullNumber = cleanDigits.length === 10 ? `+91${cleanDigits}` : `+${cleanDigits}`;
  return `tel:${fullNumber}`;
}

export function getDefaultImageForCategory(category: CategoryId): string {
  switch (category) {
    case 'Books':
      return STORE_IMAGES.books;
    case 'Stationery':
      return STORE_IMAGES.stationery;
    case 'Sports':
      return STORE_IMAGES.sports;
    case 'Gifts':
      return STORE_IMAGES.gifts;
  }
}

/* CSV Import / Export (Excel & Google Sheets friendly) */

const CSV_HEADERS = [
  'id',
  'name',
  'category',
  'subcategory',
  'price',
  'inStock',
  'featured',
  'newArrival',
  'shortDescription',
  'fullDescription',
  'brand',
  'sku',
  'image',
] as const;

function escapeCsvCell(value: string): string {
  if (value.includes('"') || value.includes(',') || value.includes('\n') || value.includes('\r')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportProductsToCsv(products: Product[]): string {
  const headerRow = CSV_HEADERS.join(',');
  const rows = products.map((p) => {
    const values = [
      p.id,
      p.name,
      p.category,
      p.subcategory,
      p.price !== null ? String(p.price) : '',
      p.inStock ? 'true' : 'false',
      p.featured ? 'true' : 'false',
      p.newArrival ? 'true' : 'false',
      p.shortDescription,
      p.fullDescription,
      p.brand ?? '',
      p.sku ?? '',
      p.image,
    ];
    return values.map(escapeCsvCell).join(',');
  });
  return [headerRow, ...rows].join('\r\n');
}

export function downloadCsvFile(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentCell);
        currentCell = '';
      } else if (ch === '\r' && next === '\n') {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = '';
      } else {
        currentCell += ch;
      }
    }
  }
  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }
  return rows.filter((r) => r.some((cell) => cell.trim().length > 0));
}

function normalizeCategory(raw: string): CategoryId {
  const cleaned = raw.trim().toLowerCase();
  if (cleaned.startsWith('stat')) return 'Stationery';
  if (cleaned.startsWith('sport')) return 'Sports';
  if (cleaned.startsWith('gift')) return 'Gifts';
  return 'Books';
}

function parseBool(raw: string | undefined, fallback: boolean): boolean {
  if (!raw) return fallback;
  const v = raw.trim().toLowerCase();
  if (['true', 'yes', '1', 'in stock', 'instock'].includes(v)) return true;
  if (['false', 'no', '0', 'out of stock', 'outofstock'].includes(v)) return false;
  return fallback;
}

export function importProductsFromCsv(
  csvText: string,
  existingProducts: Product[]
): { merged: Product[]; added: number; updated: number } {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    return { merged: existingProducts, added: 0, updated: 0 };
  }

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const indexOf = (name: string) => headers.indexOf(name.toLowerCase());

  const byId = new Map<string, Product>();
  existingProducts.forEach((p) => byId.set(p.id, p));

  let added = 0;
  let updated = 0;
  const today = new Date().toISOString().slice(0, 10);

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const get = (name: string) => {
      const idx = indexOf(name);
      return idx >= 0 && idx < row.length ? row[idx].trim() : '';
    };

    const name = get('name');
    if (!name) continue;

    const category = normalizeCategory(get('category') || 'Books');
    const id = get('id') || `item-${Date.now()}-${i}`;
    const rawPrice = get('price').replace(/[₹,\s]/g, '');
    const numericPrice = rawPrice === '' ? null : Number(rawPrice);
    const price = numericPrice !== null && Number.isFinite(numericPrice) && numericPrice > 0
      ? numericPrice
      : null;

    const product: Product = {
      id,
      name,
      category,
      subcategory: get('subcategory') || 'General',
      price,
      inStock: parseBool(get('inStock'), true),
      featured: parseBool(get('featured'), false),
      newArrival: parseBool(get('newArrival'), false),
      shortDescription: get('shortDescription') || `${name} available at Sri Balaji Book Seller.`,
      fullDescription:
        get('fullDescription') ||
        get('shortDescription') ||
        `${name} available in store at Sri Balaji Book Seller, Kamareddy.`,
      brand: get('brand') || undefined,
      sku: get('sku') || undefined,
      image: get('image') || getDefaultImageForCategory(category),
      createdAt: byId.get(id)?.createdAt ?? today,
    };

    if (byId.has(id)) {
      updated++;
    } else {
      added++;
    }
    byId.set(id, product);
  }

  return { merged: Array.from(byId.values()), added, updated };
}
