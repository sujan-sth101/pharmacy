import { getOpenAIClient } from '@/integrations/openai/client';
import * as XLSX from 'xlsx';
export type EnrichParams = {
  linkedinUrl: string;
};

async function fetchPdl(linkedinUrl: string): Promise<PdlResponse> {
  const apiKey = process.env.PDL_API_KEY ?? process.env.NEXT_PUBLIC_PDL_API_KEY;
  if (!apiKey) throw new Error('Missing PDL_API_KEY');
  const response = await fetch('https://api.peopledatalabs.com/v5/person/enrich', {
    method: 'POST',
    headers: {
      'X-API-Key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ profile: linkedinUrl }),
    next: { revalidate: 0 },
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`PDL error ${response.status}: ${text}`);
  }
  return response.json();
}

async function fetchCuFinder(linkedinUrl: string): Promise<CuFinderResponse> {
  const apiKey = process.env.CUFINDER_API_KEY ?? process.env.NEXT_PUBLIC_CUFINDER_API_KEY;
  if (!apiKey) throw new Error('Missing CUFINDER_API_KEY');
  const params = new URLSearchParams();
  params.set('linkedin_url', linkedinUrl.replace(/^https?:\/\//, ''));
  const response = await fetch('https://api.cufinder.io/v2/fwe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'x-api-key': apiKey,
    },
    body: params.toString(),
    next: { revalidate: 0 },
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`CuFinder error ${response.status}: ${text}`);
  }
  return response.json();
}

async function fetchRocketReach(linkedinUrl: string): Promise<RocketReachResponse> {
  const apiKey = process.env.ROCKETREACH_API_KEY;
  if (!apiKey) throw new Error('Missing ROCKETREACH_API_KEY');
  const url = new URL('https://api.rocketreach.co/api/v2/person/lookup');
  url.searchParams.set('linkedin_url', linkedinUrl);
  url.searchParams.set('reveal_personal_emails', "true");
  url.searchParams.set('reveal_phone_number', "false");
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      accept: 'application/json',
      'Api-Key': apiKey,
    },
    next: { revalidate: 0 },
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`RocketReach error ${response.status}: ${text}`);
  }
  return response.json();
}

export async function enrichLinkedin({ linkedinUrl }: EnrichParams) {
  if (!linkedinUrl) throw new Error('linkedinUrl required');

  // Run both providers in parallel; tolerate one failing but not both
  const results = await Promise.allSettled([
    fetchPdl(linkedinUrl),
    fetchCuFinder(linkedinUrl),
    fetchRocketReach(linkedinUrl),
  ]);

  const pdl = results[0].status === 'fulfilled' ? results[0].value : null;
  const cufinder = results[1].status === 'fulfilled' ? results[1].value : null;
  const rocketreach = results[2].status === 'fulfilled' ? results[2].value : null;

  if (!pdl && !cufinder && !rocketreach) {
    const errors = results
      .map(r => (r.status === 'rejected' ? r.reason?.message ?? String(r.reason) : null))
      .filter(Boolean)
      .join('; ');
    throw new Error(errors || 'Both providers failed');
  }

  return { pdl, cufinder, rocketreach } as { pdl: PdlResponse | null; cufinder: CuFinderResponse | null; rocketreach: RocketReachResponse | null };
}

export type Insights = {
  conversationStarters: string[];
  recentActivityInsights: string[];
  relationshipRecommendations: string[];
  personalizedEngagementStrategy: string[];
};

export async function generateInsights(input: {
  pdl: PdlResponse | null;
  cufinder: CuFinderResponse | null;
  rocketreach: RocketReachResponse | null;
}): Promise<Insights> {
  const openai = getOpenAIClient();

  // Normalize only the PDL payload and ground generations in those fields
  const pdlRaw: any = (input?.pdl as any) ?? null;
  const pdl = (pdlRaw && pdlRaw.data) ? pdlRaw.data : pdlRaw; // mock has { status, data }
  const primaryExp = Array.isArray(pdl?.experience)
    ? (pdl.experience.find((e: any) => e?.is_primary) ?? pdl.experience[0])
    : undefined;

  const pdlNormalized = {
    fullName: pdl?.full_name,
    firstName: pdl?.first_name,
    lastName: pdl?.last_name,
    title: pdl?.job_title ?? primaryExp?.title?.name,
    company: pdl?.job_company_name ?? primaryExp?.company?.name,
    companyIndustry: pdl?.job_company_industry ?? primaryExp?.company?.industry,
    companySize: pdl?.job_company_size ?? primaryExp?.company?.size,
    companyLinkedin: pdl?.job_company_linkedin_url ?? primaryExp?.company?.linkedin_url,
    linkedin: pdl?.linkedin_url,
    location: pdl?.location_name,
    skills: Array.isArray(pdl?.skills) ? pdl.skills.slice(0, 20) : [],
    recentExperience: primaryExp
      ? {
        title: primaryExp?.title?.name,
        company: primaryExp?.company?.name,
        startDate: primaryExp?.start_date,
        endDate: primaryExp?.end_date,
      }
      : undefined,
    education: Array.isArray(pdl?.education) ? pdl.education.slice(0, 2) : [],
    profiles: pdl?.profiles,
  };

  const system =
    'You are an expert B2B sales assistant. Use ONLY the provided PDL person/company fields to craft outreach insights. Avoid generic statements. Always return strict JSON.';

  const user = {
    task: 'Create four categories of insights for a salesperson reaching out to this person.',
    required_format: {
      conversationStarters: ['string', 'string', 'string'],
      recentActivityInsights: ['string', 'string'],
      relationshipRecommendations: ['string', 'string'],
      personalizedEngagementStrategy: ['string', 'string'],
    },
    data_source: 'PDL',
    pdl: pdlNormalized,
    rules: [
      'Ground each point in the specific data (role, company, industry, skills, recency).',
      'Each item is a single, short, practical sentence.',
      'No placeholders; if something is unknown, infer lightly from adjacent signals (e.g., industry, title).',
    ],
  };

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    temperature: 0.3,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: JSON.stringify(user) },
    ],
  });

  const content = completion.choices[0]?.message?.content ?? '{}';
  try {
    const parsed = JSON.parse(content);
    const insights: Insights = {
      conversationStarters: parsed.conversationStarters ?? [],
      recentActivityInsights: parsed.recentActivityInsights ?? [],
      relationshipRecommendations: parsed.relationshipRecommendations ?? [],
      personalizedEngagementStrategy: parsed.personalizedEngagementStrategy ?? [],
    };
    return insights;
  } catch {
    return {
      conversationStarters: [],
      recentActivityInsights: [],
      relationshipRecommendations: [],
      personalizedEngagementStrategy: [],
    };
  }
}


export type EmailSuggestion = {
  subject: string;
  html: string;
  previewText?: string;
};

export async function generateEmailSuggestions(pdl: PdlResponse | null): Promise<EmailSuggestion[]> {
  const openai = getOpenAIClient();

  const pdlRaw: any = pdl ?? null;
  const p = (pdlRaw && (pdlRaw as any).data) ? (pdlRaw as any).data : pdlRaw;
  const primaryExp = Array.isArray(p?.experience)
    ? (p.experience.find((e: any) => e?.is_primary) ?? p.experience[0])
    : undefined;

  const normalized = {
    fullName: p?.full_name,
    firstName: p?.first_name,
    title: p?.job_title ?? primaryExp?.title?.name,
    company: p?.job_company_name ?? primaryExp?.company?.name,
    companyIndustry: p?.job_company_industry ?? primaryExp?.company?.industry,
    companySize: p?.job_company_size ?? primaryExp?.company?.size,
    location: p?.location_name,
    skills: Array.isArray(p?.skills) ? p.skills.slice(0, 15) : [],
    recentExperience: primaryExp
      ? {
        title: primaryExp?.title?.name,
        company: primaryExp?.company?.name,
        startDate: primaryExp?.start_date,
      }
      : undefined,
  };

  const system =
    'You are a senior SDR writing concise, personalized cold emails. Use ONLY the given PDL fields. Return strict JSON.';

  const user = {
    task: 'Generate exactly 3 alternative email options (subject + html body).',
    format: [{ subject: 'string', html: 'string', previewText: 'string' }],
    constraints: [
      'Keep body under 120 words, easy to scan.',
      'Reference role/company/industry recency where relevant.',
      'No flattery or placeholders; concrete value and next step.',
      'Use simple HTML <p> and <br> only.',
    ],
    pdl: normalized,
  };

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    temperature: 0.4,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: JSON.stringify(user) },
    ],
  });

  const content = completion.choices[0]?.message?.content ?? '{}';
  try {
    const parsed = JSON.parse(content);
    const arr: EmailSuggestion[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.emails)
        ? parsed.emails
        : Array.isArray(parsed?.options)
          ? parsed.options
          : [];
    return arr
      .filter(Boolean)
      .slice(0, 3)
      .map((x: any) => ({ subject: String(x.subject || ''), html: String(x.html || ''), previewText: x.previewText ? String(x.previewText) : undefined }));
  } catch {
    return [];
  }
}


export async function sendEmail(params: {
  to: string;
  subject?: string;
  previewText?: string;
  htmlOverride?: string;
  fromAddress?: string;
}) {
  const accessToken = process.env.GMAIL_API_KEY;
  if (!accessToken) {
    throw new Error('GMAIL_API_KEY is not set');
  }

  const to = params.to;
  const fromAddress = params.fromAddress;

  const subject = params.subject ?? 'Your Convrt.ai prospect insights';
  const preheader = params.previewText
    ? `<span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;overflow:hidden">${params.previewText}</span>`
    : '';
  const html =
    params.htmlOverride ??
    `<div style="font-family:Inter,system-ui,Arial,sans-serif;line-height:1.6;color:#111827">
      ${preheader}
      <p>Thanks for trying Convrt.ai.</p>
      <p>This is a minimal sample email body. Replace with your selected option above, or keep exploring.</p>
      <p>Best,<br/>Convrt.ai Team</p>
    </div>`;

  // Encode subject for UTF-8 safety
  const encodedSubject = `=?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`;

  const lines: string[] = [];
  if (fromAddress) lines.push(`From: ${fromAddress}`);
  lines.push(
    `To: ${to}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'X-Convrt-Test: true',
    '',
    html,
  );

  const rfc822 = lines.join('\r\n');
  const raw = Buffer.from(rfc822)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

  const sendRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
    cache: 'no-store',
    next: { revalidate: 0 },
  });

  if (!sendRes.ok) {
    const errText = await sendRes.text();
    throw new Error(`Gmail send failed ${sendRes.status}: ${errText}`);
  }

  const result = await sendRes.json();
  return result;
}


export function buildExcelForEnrichment(params: {
  pdl: PdlResponse | null;
  cufinder: CuFinderResponse | null;
  rocketreach: RocketReachResponse | null;
}): ArrayBuffer {
  const wb = XLSX.utils.book_new();

  const pdlRaw: any = params?.pdl ?? null;
  const pdl: any = pdlRaw && (pdlRaw as any).data ? (pdlRaw as any).data : pdlRaw;
  const cuf: any = params?.cufinder ?? null;

  let userEmail = '';
  if (params?.rocketreach) {
    const rocketreachEmail = params?.rocketreach?.emails?.find((e: any) => e.email.length > 0);
    userEmail = rocketreachEmail?.email ?? '';
  } else if (cuf) {
    userEmail = (cuf as any)?.data?.work_email ?? '';
  }
  const top = {
    'Full Name': pdl?.full_name ?? '',
    'First Name': pdl?.first_name ?? '',
    'Last Name': pdl?.last_name ?? '',
    'Work Email': userEmail ?? '',
    'Title': pdl?.job_title ?? '',
    'Company': pdl?.job_company_name ?? '',
    'Job Role': pdl?.job_title_role ?? '',
    'Job Sub Role': pdl?.job_title_sub_role ?? '',
    'Job Class': pdl?.job_title_class ?? '',
    'Company Industry': pdl?.job_company_industry ?? '',
    'Company Size': pdl?.job_company_size ?? '',
    'Company Founded': pdl?.job_company_founded ?? '',
    'LinkedIn URL': pdl?.linkedin_url ?? '',
    'Company LinkedIn': pdl?.job_company_linkedin_url ?? '',
    'Company Website': pdl?.job_company_website ?? '',
    'Location': pdl?.location_name ?? '',
    'Industry': pdl?.industry ?? '',
    'Skills (Top)': Array.isArray(pdl?.skills) ? pdl.skills.slice(0, 20).join(', ') : '',
  };
  const wsSummary = XLSX.utils.json_to_sheet([top]);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

  const expList: any[] = Array.isArray(pdl?.experience) ? pdl.experience : [];
  const wsExp = XLSX.utils.json_to_sheet(
    expList.map((e: any) => ({
      'Title': e?.title?.name ?? '',
      'Company': e?.company?.name ?? '',
      'Role': e?.title?.role ?? '',
      'Sub Role': e?.title?.sub_role ?? '',
      'Levels': Array.isArray(e?.title?.levels) ? e.title.levels.join(', ') : '',
      'Company Size': e?.company?.size ?? '',
      'Company Industry': e?.company?.industry ?? '',
      'Start Date': e?.start_date ?? '',
      'End Date': e?.end_date ?? '',
      'Company Location': e?.company?.location?.name ?? '',
      'Company Website': e?.company?.website ?? '',
      'Company LinkedIn': e?.company?.linkedin_url ?? '',
    }))
  );
  XLSX.utils.book_append_sheet(wb, wsExp, 'Experience');

  const eduList: any[] = Array.isArray(pdl?.education) ? pdl.education : [];
  const wsEdu = XLSX.utils.json_to_sheet(
    eduList.map((ed: any) => ({
      'School': ed?.school?.name ?? '',
      'Degrees': Array.isArray(ed?.degrees) ? ed.degrees.join(', ') : '',
      'Majors': Array.isArray(ed?.majors) ? ed.majors.join(', ') : '',
      'Minors': Array.isArray(ed?.minors) ? ed.minors.join(', ') : '',
      'Start': ed?.start_date ?? '',
      'End': ed?.end_date ?? '',
      'Location': ed?.school?.location?.name ?? '',
    }))
  );
  XLSX.utils.book_append_sheet(wb, wsEdu, 'Education');

  const profList: any[] = Array.isArray(pdl?.profiles) ? pdl.profiles : [];
  const wsProf = XLSX.utils.json_to_sheet(
    profList.map((p: any) => ({
      'Network': p?.network ?? '',
      'Username': p?.username ?? '',
      'URL': p?.url ?? '',
      'ID': p?.id ?? '',
    }))
  );
  XLSX.utils.book_append_sheet(wb, wsProf, 'Profiles');

  const wsCu = XLSX.utils.json_to_sheet([
    {
      'Work Email': (cuf as any)?.data?.work_email ?? '',
      'Confidence %': (cuf as any)?.data?.confidence_level ?? '',
      'Query': (cuf as any)?.data?.query ?? '',
      'Credit Left': (cuf as any)?.data?.credit_count ?? '',
    },
  ]);
  XLSX.utils.book_append_sheet(wb, wsCu, 'CuFinder');

  const arrayBuffer: ArrayBuffer = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as unknown as ArrayBuffer;
  return arrayBuffer;
}


export type CuFinderResponse = unknown;

export interface PdlCompanyLocation {
  name?: string;
  locality?: string | null;
  metro?: string | null;
  region?: string | null;
  country?: string | null;
  continent?: string | null;
  street_address?: string | null;
  address_line_2?: string | null;
  postal_code?: string | null;
  geo?: string | null;
}

export interface PdlCompany {
  name?: string | null;
  size?: string | null;
  id?: string | null;
  founded?: number | null;
  industry?: string | null;
  location?: PdlCompanyLocation | null;
  linkedin_url?: string | null;
  linkedin_id?: string | null;
  facebook_url?: string | null;
  twitter_url?: string | null;
  website?: string | null;
}

export interface PdlTitle {
  name?: string | null;
  class?: string | null;
  role?: string | null;
  sub_role?: string | null;
  levels?: string[];
}

export interface PdlExperienceItem {
  company?: PdlCompany;
  location_names?: string[];
  end_date?: string | null;
  start_date?: string | null;
  title?: PdlTitle;
  is_primary?: boolean;
}

export interface PdlSchoolLocation {
  name?: string;
  locality?: string | null;
  region?: string | null;
  country?: string | null;
  continent?: string | null;
}

export interface PdlSchool {
  name?: string;
  type?: string;
  id?: string;
  location?: PdlSchoolLocation | null;
  linkedin_url?: string | null;
  facebook_url?: string | null;
  twitter_url?: string | null;
  linkedin_id?: string | null;
  website?: string | null;
  domain?: string | null;
}

export interface PdlEducationItem {
  school?: PdlSchool;
  degrees?: string[];
  start_date?: string | null;
  end_date?: string | null;
  majors?: string[];
  minors?: string[];
  gpa?: number | null;
}

export interface PdlProfileItem {
  network?: string;
  id?: string;
  url?: string;
  username?: string;
}

export interface PdlResponse {
  status?: number;
  likelihood?: number;
  data?: {
    id?: string;
    full_name?: string;
    first_name?: string;
    middle_initial?: string;
    middle_name?: string;
    last_initial?: string;
    last_name?: string;
    sex?: string;
    birth_year?: boolean | number | null;
    birth_date?: boolean | string | null;
    linkedin_url?: string;
    linkedin_username?: string;
    linkedin_id?: string;
    facebook_url?: string | null;
    facebook_username?: string | null;
    facebook_id?: string | null;
    twitter_url?: string | null;
    twitter_username?: string | null;
    github_url?: string | null;
    github_username?: string | null;
    work_email?: boolean | string | null;
    personal_emails?: boolean | string[] | null;
    recommended_personal_email?: boolean | string | null;
    mobile_phone?: boolean | string | null;
    industry?: string | null;
    job_title?: string | null;
    job_title_role?: string | null;
    job_title_sub_role?: string | null;
    job_title_class?: string | null;
    job_title_levels?: string[];
    job_company_id?: string;
    job_company_name?: string;
    job_company_website?: string;
    job_company_size?: string;
    job_company_founded?: number | null;
    job_company_industry?: string | null;
    job_company_linkedin_url?: string;
    job_company_linkedin_id?: string;
    job_company_facebook_url?: string | null;
    job_company_twitter_url?: string | null;
    job_company_location_name?: string | null;
    job_company_location_locality?: string | null;
    job_company_location_metro?: string | null;
    job_company_location_region?: string | null;
    job_company_location_geo?: string | null;
    job_company_location_street_address?: string | null;
    job_company_location_address_line_2?: string | null;
    job_company_location_postal_code?: string | null;
    job_company_location_country?: string | null;
    job_company_location_continent?: string | null;
    job_last_changed?: string;
    job_last_verified?: string;
    job_start_date?: string;
    location_name?: boolean | string | null;
    location_locality?: boolean | string | null;
    location_metro?: boolean | string | null;
    location_region?: boolean | string | null;
    location_country?: string;
    location_continent?: string;
    location_street_address?: boolean | string | null;
    location_address_line_2?: string | null;
    location_postal_code?: boolean | string | null;
    location_geo?: boolean | string | null;
    location_last_updated?: string;
    phone_numbers?: boolean | string[] | null;
    emails?: boolean | string[] | null;
    interests?: string[];
    skills?: string[];
    location_names?: boolean | string[] | null;
    regions?: boolean | string[] | null;
    countries?: string[];
    street_addresses?: boolean | string[] | null;
    experience?: PdlExperienceItem[];
    education?: PdlEducationItem[];
    profiles?: PdlProfileItem[];
    dataset_version?: string;
  };
}

export interface RocketReachProfileList {
  id?: number;
  name?: string;
}

export interface RocketReachLinks {
  linkedin?: string;
}

export interface RocketReachJobHistoryItem {
  start_date?: string;
  end_date?: string | null;
  company?: string;
  company_name?: string;
  company_id?: number | null;
  company_linkedin_url?: string | null;
  department?: string;
  title?: string;
  highest_level?: string;
  description?: string;
  last_updated?: string;
  sub_department?: string;
  is_current?: boolean;
}

export interface RocketReachEducationItem {
  major?: string | null;
  school?: string | null;
  degree?: string | null;
  start?: number | null;
  end?: number | null;
}

export interface RocketReachTag {
  id?: number;
  name?: string;
}

export interface RocketReachEmailItem {
  email?: string;
  smtp_valid?: string;
  type?: string;
  last_validation_check?: string;
  grade?: string;
}

export interface RocketReachResponse {
  profile_list?: RocketReachProfileList;
  id?: number;
  status?: string;
  name?: string;
  profile_pic?: string;
  linkedin_url?: string;
  links?: RocketReachLinks;
  location?: string;
  current_title?: string;
  current_employer?: string;
  current_employer_id?: number;
  current_employer_domain?: string;
  current_employer_website?: string;
  current_employer_linkedin_url?: string;
  current_employer_industry?: string | null;
  job_history?: RocketReachJobHistoryItem[];
  education?: RocketReachEducationItem[];
  skills?: string[];
  birth_year?: number | null;
  region_latitude?: number | null;
  region_longitude?: number | null;
  city?: string | null;
  region?: string | null;
  country?: string | null;
  country_code?: string | null;
  npi_data?: unknown;
  tags?: RocketReachTag[];
  recommended_email?: string | null;
  recommended_personal_email?: string | null;
  recommended_professional_email?: string | null;
  current_work_email?: string | null;
  current_personal_email?: string | null;
  emails?: RocketReachEmailItem[];
  phones?: unknown[];
}
