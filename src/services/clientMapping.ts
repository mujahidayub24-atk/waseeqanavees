import { ClientRecord, DynamicVariable, FormField } from '../types';

const VAULT_PREFIX = 'enc_v1:';
const VAULT_SECRET = 'DeedWriter#MAE_ClientVault_2026!PK';

function deriveKeyBytes(): Uint8Array {
  return new TextEncoder().encode(VAULT_SECRET);
}

/**
 * Encrypts/obfuscates sensitive client contact, address, and tax identifier strings
 * before persisting to browser storage. Unicode-safe (handles Urdu and English text)
 * and zero-dependency across browser and Node test environments.
 */
export function sealSensitiveField(plain?: string): string {
  const value = typeof plain === 'string' ? plain : '';
  if (!value) return '';
  if (value.startsWith(VAULT_PREFIX)) return value;

  const textBytes = new TextEncoder().encode(value);
  const keyBytes = deriveKeyBytes();
  let hex = '';
  let checksum = 0;

  for (let i = 0; i < textBytes.length; i++) {
    const k = keyBytes[i % keyBytes.length];
    const xored = (textBytes[i] ^ k ^ ((i * 31) & 0xff)) & 0xff;
    checksum = (checksum + textBytes[i] * (i + 1)) % 65535;
    hex += xored.toString(16).padStart(2, '0');
  }

  const checkHex = checksum.toString(16).padStart(4, '0');
  return `${VAULT_PREFIX}${checkHex}:${hex}`;
}

export function unsealSensitiveField(stored?: string): string {
  const value = typeof stored === 'string' ? stored : '';
  if (!value) return '';
  if (!value.startsWith(VAULT_PREFIX)) return value;

  const payload = value.slice(VAULT_PREFIX.length);
  const colonIdx = payload.indexOf(':');
  if (colonIdx <= 0) return value;

  const checkHex = payload.slice(0, colonIdx);
  const hex = payload.slice(colonIdx + 1);
  if (hex.length % 2 !== 0) return '';

  try {
    const keyBytes = deriveKeyBytes();
    const out = new Uint8Array(hex.length / 2);
    let checksum = 0;

    for (let i = 0; i < out.length; i++) {
      const byteVal = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
      if (Number.isNaN(byteVal)) return '';
      const k = keyBytes[i % keyBytes.length];
      const plainByte = (byteVal ^ k ^ ((i * 31) & 0xff)) & 0xff;
      out[i] = plainByte;
      checksum = (checksum + plainByte * (i + 1)) % 65535;
    }

    if (checksum.toString(16).padStart(4, '0') !== checkHex) {
      return '';
    }
    return new TextDecoder().decode(out);
  } catch {
    return '';
  }
}

export function maskSensitiveIdentifier(value?: string, tailVisible = 4): string {
  const raw = (value || '').trim();
  if (!raw) return '—';
  if (raw.length <= tailVisible + 2) {
    return '•'.repeat(Math.max(4, raw.length));
  }
  const head = raw.includes('-') ? raw.slice(0, Math.min(5, raw.indexOf('-') + 1)) : '';
  const tail = raw.slice(-tailVisible);
  const maskedLen = Math.max(4, raw.length - head.length - tail.length);
  return `${head}${'•'.repeat(Math.min(8, maskedLen))}${tail}`;
}

export function formatClientAddressLine(client: Pick<ClientRecord, 'address' | 'city' | 'province' | 'postal_code'>): string {
  return [client.address, client.city, client.province, client.postal_code]
    .map((p) => (p || '').trim())
    .filter(Boolean)
    .join(', ');
}

export interface DraftPartyRoleOption {
  id: string;
  labelEn: string;
  labelUr: string;
  prefixes: string[];
}

const KNOWN_PARTY_PREFIXES: Array<{
  id: string;
  labelEn: string;
  labelUr: string;
  prefixes: string[];
}> = [
  { id: 'seller', labelEn: 'Seller / Vendor (First Party)', labelUr: 'فروخت کنندہ (فریق اول)', prefixes: ['seller'] },
  { id: 'buyer', labelEn: 'Buyer / Vendee (Second Party)', labelUr: 'خریدار (فریق دوم)', prefixes: ['buyer', 'purchaser'] },
  { id: 'landlord', labelEn: 'Landlord / Lessor', labelUr: 'مالک مکان', prefixes: ['landlord', 'lessor'] },
  { id: 'tenant', labelEn: 'Tenant / Lessee', labelUr: 'کرایہ دار', prefixes: ['tenant', 'lessee'] },
  { id: 'principal', labelEn: 'Principal / Executant', labelUr: 'موکل / مختار دہندہ', prefixes: ['principal'] },
  { id: 'attorney', labelEn: 'Attorney / Agent', labelUr: 'مختار عام / نمائندہ', prefixes: ['attorney'] },
  { id: 'special_attorney', labelEn: 'Special Attorney', labelUr: 'مختار خاص', prefixes: ['special_attorney'] },
  { id: 'petitioner', labelEn: 'Petitioner / Appellant', labelUr: 'سائل / اپیل کنندہ', prefixes: ['petitioner', 'appellant', 'plaintiff', 'claimant'] },
  { id: 'respondent', labelEn: 'Respondent / Defendant', labelUr: 'مدعا علیہ / ذمہ دار', prefixes: ['respondent', 'defendant', 'recipient'] },
  { id: 'litigant', labelEn: 'Litigant / Party', labelUr: 'فریق مقدمہ', prefixes: ['litigant'] },
  { id: 'deponent', labelEn: 'Deponent / Declarant', labelUr: 'حلف بردار', prefixes: ['deponent', 'declarant', 'affiant'] },
  { id: 'party1', labelEn: 'First Party', labelUr: 'فریق اول', prefixes: ['party1', 'first_party', 'party_1'] },
  { id: 'party2', labelEn: 'Second Party', labelUr: 'فریق دوم', prefixes: ['party2', 'second_party', 'party_2'] },
  { id: 'sender', labelEn: 'Sender / Client', labelUr: 'مرسل / کلائنٹ', prefixes: ['sender', 'client'] },
];

export function detectDraftPartyRoles(fields: FormField[]): DraftPartyRoleOption[] {
  const detected: DraftPartyRoleOption[] = [];
  const keys = fields.map((f) => f.placeholder_key.toLowerCase());

  for (const role of KNOWN_PARTY_PREFIXES) {
    const matchesRole = keys.some((k) =>
      role.prefixes.some((p) => k === p || k.startsWith(`${p}_`) || k.includes(`_${p}_`))
    );
    if (matchesRole) {
      detected.push(role);
    }
  }

  // Detect numbered multi-party keys (e.g. seller_1_name, buyer_1_name)
  if (detected.length === 0) {
    const hasPrimary = keys.some((k) =>
      ['name', 'person_name', 'full_name', 'cnic', 'father_name', 'mobile', 'address', 'email'].includes(k)
    );
    if (hasPrimary || fields.length > 0) {
      detected.push({
        id: 'primary',
        labelEn: 'Primary Party / Client',
        labelUr: 'بنیادی فریق / کلائنٹ',
        prefixes: ['primary', 'person', 'client', ''],
      });
    }
  }

  return detected;
}

function isPropertyOrChamberAddressKey(key: string): boolean {
  return (
    key.includes('property') ||
    key.includes('chamber') ||
    key.includes('plot') ||
    key.includes('premises') ||
    key.includes('court') ||
    key.includes('khasra')
  );
}

export function mapClientToDraftFormValues(
  client: ClientRecord,
  fields: FormField[],
  targetRoleId = 'primary',
  existingValues: Record<string, any> = {}
): {
  nextValues: Record<string, any>;
  updatedKeys: string[];
  updatedLabels: string[];
} {
  const nextValues: Record<string, any> = { ...existingValues };
  const updatedKeys: string[] = [];
  const updatedLabels: string[] = [];

  const roles = detectDraftPartyRoles(fields);
  const selectedRole = roles.find((r) => r.id === targetRoleId) || roles[0];
  const rolePrefixes = selectedRole ? selectedRole.prefixes.filter(Boolean) : [];
  const hasMultipleRoles = roles.length > 1;

  const formattedAddress = formatClientAddressLine(client);
  const displayName =
    client.client_type !== 'individual' && client.organization_name?.trim()
      ? `${client.organization_name.trim()} (through ${client.full_name})`
      : client.full_name;

  for (const field of fields) {
    const key = field.placeholder_key.toLowerCase();
    const label = field.label.toLowerCase();

    // Never overwrite specialized long_text legal brief bodies or witness fields unless explicitly matched
    if (field.field_type === 'long_text') continue;
    if (key.includes('witness') && targetRoleId !== 'witness') continue;

    // If the template has distinct roles (e.g. seller & buyer), only map fields matching the chosen role
    // OR unprefixed shared client/tax keys.
    const matchesAnyKnownRole = KNOWN_PARTY_PREFIXES.find((r) =>
      r.prefixes.some((p) => key === p || key.startsWith(`${p}_`))
    );
    if (hasMultipleRoles && matchesAnyKnownRole && matchesAnyKnownRole.id !== selectedRole?.id) {
      continue;
    }

    // Also handle numbered party fields like seller_1_name when targetRoleId === 'seller'
    const matchesSelectedPrefix =
      rolePrefixes.length === 0 ||
      rolePrefixes.some((p) => key === p || key.startsWith(`${p}_`)) ||
      !matchesAnyKnownRole;

    if (!matchesSelectedPrefix) continue;

    let valueToSet: string | undefined;

    if (
      key.includes('ntn') ||
      key.includes('tax_id') ||
      key.includes('tax_number') ||
      label.includes('ntn') ||
      label.includes('tax id')
    ) {
      valueToSet = client.ntn || '';
    } else if (key.includes('strn') || label.includes('strn') || label.includes('sales tax')) {
      valueToSet = client.strn || '';
    } else if (field.field_type === 'cnic' || key.includes('cnic') || key.includes('nic')) {
      valueToSet = client.cnic || '';
    } else if (field.field_type === 'mobile' || key.includes('mobile') || key.includes('phone') || key.includes('contact')) {
      valueToSet = client.mobile || '';
    } else if (key.includes('email')) {
      valueToSet = client.email || '';
    } else if (
      field.field_type === 'father_name' ||
      key.includes('father') ||
      key.includes('representative') ||
      key.includes('so_do_wo')
    ) {
      valueToSet = client.father_or_representative_name || '';
    } else if (
      (field.field_type === 'address' || key.includes('address')) &&
      !isPropertyOrChamberAddressKey(key)
    ) {
      valueToSet = formattedAddress;
    } else if (key === 'city' || key.endsWith('_city')) {
      if (!key.includes('court') && !key.includes('property')) {
        valueToSet = client.city || '';
      }
    } else if (
      field.field_type === 'name' ||
      key === 'name' ||
      key.endsWith('_name') ||
      key === 'brief_filed_for'
    ) {
      if (
        !key.includes('father') &&
        !key.includes('court') &&
        !key.includes('counsel') &&
        !key.includes('advocate') &&
        !key.includes('witness') &&
        !key.includes('bank')
      ) {
        valueToSet = displayName;
      }
    }

    if (valueToSet && valueToSet.trim()) {
      const trimmed = valueToSet.trim();
      if (nextValues[field.placeholder_key] !== trimmed) {
        nextValues[field.placeholder_key] = trimmed;
        updatedKeys.push(field.placeholder_key);
        updatedLabels.push(field.label);
      }
    }
  }

  return { nextValues, updatedKeys, updatedLabels };
}

export function buildDynamicVariableValuesFromClient(
  client: ClientRecord,
  existingVars: DynamicVariable[]
): DynamicVariable[] {
  const now = new Date().toISOString();
  const formattedAddress = formatClientAddressLine(client);
  const displayName =
    client.client_type !== 'individual' && client.organization_name?.trim()
      ? `${client.organization_name.trim()} (${client.full_name})`
      : client.full_name;

  const updatesByTokenLower: Record<string, string> = {
    '[client name]': displayName,
    '[party name]': displayName,
    '[cnic]': client.cnic || '',
    '[mobile]': client.mobile || '',
    '[address]': formattedAddress,
    '[email]': client.email || '',
    '[ntn]': client.ntn || '',
    '[tax id]': client.ntn || client.strn || '',
    '[strn]': client.strn || '',
  };

  const nextVars = existingVars.map((v) => {
    const replacement = updatesByTokenLower[v.token.toLowerCase()];
    if (replacement && replacement.trim()) {
      return { ...v, value: replacement.trim(), updated_at: now };
    }
    return v;
  });

  // Add [NTN] or [Tax ID] dynamic variable automatically if the client has one and it's not yet in the list
  const ensureToken = (token: string, label: string, label_ur: string, value: string) => {
    if (!value.trim()) return;
    if (!nextVars.some((v) => v.token.toLowerCase() === token.toLowerCase())) {
      nextVars.push({
        id: `dv-client-${token.replace(/[^a-z0-9]/gi, '').toLowerCase()}`,
        token,
        label,
        label_ur,
        value: value.trim(),
        field_type: 'text',
        is_system: false,
        updated_at: now,
      });
    }
  };

  ensureToken('[NTN]', 'Client NTN', 'کلائنٹ این ٹی این', client.ntn || '');
  ensureToken('[STRN]', 'Client STRN', 'کلائنٹ ایس ٹی آر این', client.strn || '');
  ensureToken('[Address]', 'Client Address', 'کلائنٹ کا پتہ', formattedAddress);

  return nextVars;
}

export function extractClientSeedFromDraft(
  fields: FormField[],
  formValues: Record<string, any>,
  roleId = 'primary'
): {
  full_name: string;
  father_or_representative_name: string;
  cnic: string;
  mobile: string;
  email: string;
  address: string;
  ntn: string;
} {
  const roles = detectDraftPartyRoles(fields);
  const selectedRole = roles.find((r) => r.id === roleId) || roles[0];
  const prefixes = selectedRole ? selectedRole.prefixes.filter(Boolean) : [];

  const findVal = (predicate: (f: FormField, key: string) => boolean): string => {
    // Prefer role-prefixed match first
    const roleMatch = fields.find((f) => {
      const k = f.placeholder_key.toLowerCase();
      const hasPrefix = prefixes.length === 0 || prefixes.some((p) => k === p || k.startsWith(`${p}_`));
      return hasPrefix && predicate(f, k) && String(formValues[f.placeholder_key] || '').trim();
    });
    if (roleMatch) return String(formValues[roleMatch.placeholder_key] || '').trim();

    const anyMatch = fields.find(
      (f) => predicate(f, f.placeholder_key.toLowerCase()) && String(formValues[f.placeholder_key] || '').trim()
    );
    return anyMatch ? String(formValues[anyMatch.placeholder_key] || '').trim() : '';
  };

  return {
    full_name: findVal(
      (f, k) =>
        (f.field_type === 'name' || k === 'name' || k.endsWith('_name')) &&
        !k.includes('father') &&
        !k.includes('court') &&
        !k.includes('counsel') &&
        !k.includes('advocate') &&
        !k.includes('witness')
    ),
    father_or_representative_name: findVal(
      (f, k) => f.field_type === 'father_name' || k.includes('father') || k.includes('representative')
    ),
    cnic: findVal((f, k) => f.field_type === 'cnic' || k.includes('cnic')),
    mobile: findVal((f, k) => f.field_type === 'mobile' || k.includes('mobile') || k.includes('phone')),
    email: findVal((_f, k) => k.includes('email')),
    address: findVal(
      (f, k) => (f.field_type === 'address' || k.includes('address')) && !isPropertyOrChamberAddressKey(k)
    ),
    ntn: findVal((_f, k) => k.includes('ntn') || k.includes('tax_id')),
  };
}
