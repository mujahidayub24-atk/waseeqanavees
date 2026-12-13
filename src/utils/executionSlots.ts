import type { LegalFormTemplate } from '../types';
import type { ExecutionMediaMap, ExecutionSlotMedia } from './legalPdfExport';
import { StorageService } from '../services/storage';

export interface ResolvedExecutionSlots {
  executionMedia: ExecutionMediaMap;
  extraWitnesses: ExecutionSlotMedia[];
  hasCheckedWitnesses: boolean;
}

function cleanStr(val: unknown): string {
  return typeof val === 'string' ? val.trim() : '';
}

function pickWitnessFromForm(
  fv: Record<string, any>,
  prefixes: string[]
): { name: string; fatherName: string; cnic: string } {
  for (const p of prefixes) {
    const name = cleanStr(fv[`${p}name`]) || cleanStr(fv[`${p}full_name`]);
    const fatherName =
      cleanStr(fv[`${p}father`]) ||
      cleanStr(fv[`${p}father_name`]) ||
      cleanStr(fv[`${p}husband_name`]);
    const cnic = cleanStr(fv[`${p}cnic`]);
    if (name || fatherName || cnic) {
      return { name, fatherName, cnic };
    }
  }
  return { name: '', fatherName: '', cnic: '' };
}

export function buildExecutionSlotsForTemplate(
  template: LegalFormTemplate,
  formValues: Record<string, any> | undefined | null,
  savedExecutionMedia?: ExecutionMediaMap
): ResolvedExecutionSlots {
  const fv = formValues || {};
  const sd = template.standardized_draft;
  const extractedParties = StorageService.extractPartiesFromDeedValues(fv);
  const saved = savedExecutionMedia || {};

  const checkedWitnesses =
    sd && sd.witnesses_enabled
      ? (sd.witnesses || []).filter((w) => w.checked)
      : [];

  const p1Saved = saved.party1 || {};
  const p2Saved = saved.party2 || {};
  const w1Saved = saved.witness1 || {};
  const w2Saved = saved.witness2 || {};

  const p1Name =
    cleanStr(p1Saved.name) ||
    extractedParties.party1?.full_name ||
    (sd?.first_party?.enabled ? cleanStr(sd.first_party.name) : '');
  const p1Father =
    cleanStr(p1Saved.fatherName) ||
    extractedParties.party1?.father_name ||
    (sd?.first_party?.enabled ? cleanStr(sd.first_party.father_name) : '');
  const p1Cnic =
    cleanStr(p1Saved.cnic) ||
    extractedParties.party1?.cnic ||
    (sd?.first_party?.enabled ? cleanStr(sd.first_party.cnic) : '');
  const p1Role =
    cleanStr(p1Saved.roleLabel) ||
    (sd?.first_party?.enabled ? cleanStr(sd.first_party.role_label) : '');

  const p2Name =
    cleanStr(p2Saved.name) ||
    extractedParties.party2?.full_name ||
    (sd?.second_party?.enabled ? cleanStr(sd.second_party.name) : '');
  const p2Father =
    cleanStr(p2Saved.fatherName) ||
    extractedParties.party2?.father_name ||
    (sd?.second_party?.enabled ? cleanStr(sd.second_party.father_name) : '');
  const p2Cnic =
    cleanStr(p2Saved.cnic) ||
    extractedParties.party2?.cnic ||
    (sd?.second_party?.enabled ? cleanStr(sd.second_party.cnic) : '');
  const p2Role =
    cleanStr(p2Saved.roleLabel) ||
    (sd?.second_party?.enabled ? cleanStr(sd.second_party.role_label) : '');

  const w1FromForm = pickWitnessFromForm(fv, ['witness_1_', 'witness1_', 'witness_']);
  const w2FromForm = pickWitnessFromForm(fv, ['witness_2_', 'witness2_']);

  const sdW1 = checkedWitnesses[0];
  const sdW2 = checkedWitnesses[1];

  const witness1: ExecutionSlotMedia = {
    ...w1Saved,
    name: cleanStr(w1Saved.name) || w1FromForm.name || cleanStr(sdW1?.name) || undefined,
    fatherName:
      cleanStr(w1Saved.fatherName) ||
      w1FromForm.fatherName ||
      cleanStr(sdW1?.father_name) ||
      undefined,
    cnic: cleanStr(w1Saved.cnic) || w1FromForm.cnic || cleanStr(sdW1?.cnic) || undefined,
  };

  const witness2: ExecutionSlotMedia = {
    ...w2Saved,
    name: cleanStr(w2Saved.name) || w2FromForm.name || cleanStr(sdW2?.name) || undefined,
    fatherName:
      cleanStr(w2Saved.fatherName) ||
      w2FromForm.fatherName ||
      cleanStr(sdW2?.father_name) ||
      undefined,
    cnic: cleanStr(w2Saved.cnic) || w2FromForm.cnic || cleanStr(sdW2?.cnic) || undefined,
  };

  const extraWitnesses: ExecutionSlotMedia[] = [];
  const maxExtraIdx = Math.max(checkedWitnesses.length, 4);
  for (let i = 2; i < maxExtraIdx; i++) {
    const idxNum = i + 1;
    const wForm = pickWitnessFromForm(fv, [`witness_${idxNum}_`, `witness${idxNum}_`]);
    const sdW = checkedWitnesses[i];
    const name = wForm.name || cleanStr(sdW?.name);
    const fatherName = wForm.fatherName || cleanStr(sdW?.father_name);
    const cnic = wForm.cnic || cleanStr(sdW?.cnic);
    if (sdW || name || fatherName || cnic) {
      extraWitnesses.push({
        name: name || undefined,
        fatherName: fatherName || undefined,
        cnic: cnic || undefined,
      });
    }
  }

  const hasFormWitness = Boolean(
    w1FromForm.name ||
      w1FromForm.cnic ||
      w2FromForm.name ||
      w2FromForm.cnic ||
      extraWitnesses.length > 0
  );

  return {
    executionMedia: {
      party1: {
        ...p1Saved,
        name: p1Name || undefined,
        fatherName: p1Father || undefined,
        cnic: p1Cnic || undefined,
        roleLabel: p1Role || undefined,
      },
      party2: {
        ...p2Saved,
        name: p2Name || undefined,
        fatherName: p2Father || undefined,
        cnic: p2Cnic || undefined,
        roleLabel: p2Role || undefined,
      },
      witness1,
      witness2,
    },
    extraWitnesses,
    hasCheckedWitnesses: checkedWitnesses.length > 0 || hasFormWitness,
  };
}

export function formatSlotNameAndFather(
  slot: ExecutionSlotMedia | undefined,
  isUrdu: boolean
): string {
  const name = cleanStr(slot?.name);
  const father = cleanStr(slot?.fatherName);
  if (name && father) {
    return isUrdu ? `${name} ولد ${father}` : `${name} S/O ${father}`;
  }
  return name;
}
