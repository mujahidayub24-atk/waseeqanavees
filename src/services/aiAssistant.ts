import { authorizedFetch } from './apiAuth';

export interface OcrExtractFieldHint {
  key: string;
  label: string;
  labelUr?: string;
}

export interface OcrExtractResponse {
  documentType: string;
  confidenceNote: string;
  extractedValues: Record<string, string>;
}

export interface DraftTranslateRequest {
  mode: 'translate' | 'generate';
  textOrPoints: string;
  targetLanguage: 'ur' | 'en' | 'auto';
  categoryName?: string;
  documentTitle?: string;
  knownPlaceholders?: string[];
}

export interface DraftTranslateResponse {
  resultText: string;
  notes?: string;
  sourceLanguage?: 'ur' | 'en';
  targetLanguage?: 'ur' | 'en';
  preservedPlaceholders?: number;
  totalPlaceholders?: number;
  missingPlaceholders?: string[];
}

export interface ResumeTailorRequest {
  currentSummary: string;
  jobTitle: string;
  targetJobDescription?: string;
  skills: string[];
  language: 'ur' | 'en';
}

export interface ResumeTailorResponse {
  tailoredSummary: string;
  suggestedSkills: string[];
  improvementTips: string[];
}

export interface SendEmailRequest {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface SendEmailResponse {
  sent: boolean;
  configured: boolean;
  message: string;
}

export async function runAiOcrExtract(params: {
  imageBase64: string;
  mimeType: string;
  fields: OcrExtractFieldHint[];
  uiLanguage: 'ur' | 'en';
}): Promise<OcrExtractResponse> {
  const res = await authorizedFetch('/api/ai/ocr-extract', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'OCR extraction failed.');
  }
  return data as OcrExtractResponse;
}

export async function runAiDraftTranslate(
  params: DraftTranslateRequest
): Promise<DraftTranslateResponse> {
  const res = await authorizedFetch('/api/ai/draft-translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'AI draft translation failed.');
  }
  return data as DraftTranslateResponse;
}

export async function runAiResumeTailor(
  params: ResumeTailorRequest
): Promise<ResumeTailorResponse> {
  const res = await authorizedFetch('/api/ai/resume-tailor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'AI resume tailoring failed.');
  }
  return data as ResumeTailorResponse;
}

export interface EmailStatusResponse {
  configured: boolean;
  host: string | null;
  port: number;
  from: string;
}

export async function getPortalEmailStatus(): Promise<EmailStatusResponse> {
  const res = await authorizedFetch('/api/notifications/email-status');
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Failed to check SMTP status.');
  }
  return data as EmailStatusResponse;
}

export async function sendPortalEmailAlert(
  params: SendEmailRequest
): Promise<SendEmailResponse> {
  const res = await authorizedFetch('/api/notifications/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Failed to send email alert.');
  }
  return data as SendEmailResponse;
}

export interface SemanticSearchTemplateInput {
  id: string;
  title: string;
  title_ur?: string;
  description?: string;
  description_ur?: string;
  category?: string;
  language?: string;
  fieldLabels?: string[];
}

export interface SemanticSearchClauseInput {
  id: string;
  title: string;
  title_ur?: string;
  category?: string;
  category_ur?: string;
  text_preview?: string;
  tags?: string[];
}

export interface SemanticSearchMatch {
  id: string;
  relevanceScore: number;
  reason: string;
}

export interface SemanticSearchResponse {
  queryInterpretation: string;
  templateMatches: SemanticSearchMatch[];
  clauseMatches: SemanticSearchMatch[];
}

export async function runAiSemanticSearch(params: {
  query: string;
  mode: 'templates' | 'clauses' | 'both';
  uiLanguage: 'en' | 'ur';
  templates?: SemanticSearchTemplateInput[];
  clauses?: SemanticSearchClauseInput[];
}): Promise<SemanticSearchResponse> {
  const res = await authorizedFetch('/api/ai/semantic-search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'AI semantic search failed.');
  }
  return data as SemanticSearchResponse;
}

export interface CategoryAssistSubcategory {
  name: string;
  name_ur: string;
  description: string;
  description_ur: string;
}

export interface CategoryAssistResponse {
  name: string;
  name_ur: string;
  description: string;
  description_ur: string;
  icon: string;
  accentColor: 'amber' | 'emerald' | 'sky' | 'violet' | 'rose';
  suggestedSubcategories: CategoryAssistSubcategory[];
}

export async function runAiCategoryAssist(params: {
  concept: string;
  uiLanguage: 'en' | 'ur';
}): Promise<CategoryAssistResponse> {
  const res = await authorizedFetch('/api/ai/category-assist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'AI category assist failed.');
  }
  return data as CategoryAssistResponse;
}

export interface DraftChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

export interface DraftChatRequest {
  message: string;
  history: DraftChatHistoryTurn[];
  documentTitle?: string;
  categoryName?: string;
  subcategoryName?: string;
  documentLanguage: 'en' | 'ur';
  uiLanguage: 'en' | 'ur';
  draftText?: string;
  clauseTargetLabel?: string;
  knownPlaceholders?: string[];
}

export interface DraftChatResponse {
  reply: string;
  suggestedClauseTitle?: string;
  suggestedClauseText?: string;
  clauseLanguage?: 'ur' | 'en';
  quickFollowUps?: string[];
}

export async function runAiDraftChat(
  params: DraftChatRequest
): Promise<DraftChatResponse> {
  const res = await authorizedFetch('/api/ai/draft-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'AI legal drafting chat failed.');
  }
  return data as DraftChatResponse;
}

