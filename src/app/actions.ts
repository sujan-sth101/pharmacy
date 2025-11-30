'use server';

import { enrichLinkedin, generateInsights, generateEmailSuggestions, sendEmail, buildExcelForEnrichment } from '@/lib/scraper';

export async function enrichAndGenerate(linkedinUrl: string) {
  const data = await enrichLinkedin({ linkedinUrl });
  const insights = await generateInsights({ pdl: data.pdl, cufinder: null, rocketreach: data.rocketreach });
  const emailOptions = await generateEmailSuggestions(data.pdl);
  return { success: true, data, insights, emailOptions };
}

export async function enrichAndGenerateAction(_prevState: any, formData: FormData) {
  const url = String(formData.get('linkedinUrl') || '');
  return enrichAndGenerate(url);
}

export async function sendEmailAction(params: {
  to: string;
  subject?: string;
  previewText?: string;
  html?: string;
  fromAddress?: string;
}) {
  const result = await sendEmail({
    to: params.to,
    subject: params.subject,
    previewText: params.previewText,
    htmlOverride: params.html,
    fromAddress: params.fromAddress,
  });
  return { success: true, result };
}

export async function exportExcelAction(params: { pdl: unknown; cufinder: unknown; rocketreach: unknown }) {
  const arrayBuffer = buildExcelForEnrichment({ pdl: params.pdl as any, cufinder: params.cufinder as any, rocketreach: params.rocketreach as any });
  // Encode to base64 for client download
  const base64 = Buffer.from(new Uint8Array(arrayBuffer)).toString('base64');
  return {
    success: true,
    filename: 'convrt-enrichment.xlsx',
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    base64,
  };
}

export async function exportExcelFormAction(_prevState: any, formData: FormData) {
  const pdlJson = formData.get('pdl') as string | null;
  const cufJson = formData.get('cufinder') as string | null;
  const rocketreachJson = formData.get('rocketreach') as string | null;
  const pdl = pdlJson ? JSON.parse(pdlJson) : null;
  const cufinder = cufJson ? JSON.parse(cufJson) : null;
  const rocketreach = rocketreachJson ? JSON.parse(rocketreachJson) : null;
  return exportExcelAction({ pdl, cufinder, rocketreach });
}

export async function sendEmailFormAction(_prevState: any, formData: FormData) {
  const to = String(formData.get('to') || '');
  const subject = formData.get('subject') ? String(formData.get('subject')) : undefined;
  const html = formData.get('html') ? String(formData.get('html')) : undefined;
  const previewText = formData.get('previewText') ? String(formData.get('previewText')) : undefined;
  const fromAddress = formData.get('fromAddress') ? String(formData.get('fromAddress')) : undefined;
  return sendEmailAction({ to, subject, html, previewText, fromAddress });
}
