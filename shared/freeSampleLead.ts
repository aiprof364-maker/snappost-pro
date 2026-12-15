import {
  CAMPAIGN_KEYS,
  sanitizeCampaignValue,
  type CampaignParams,
} from "./campaignParams";

export function sanitizeCampaignParams(
  params: CampaignParams | undefined
): CampaignParams {
  const result: CampaignParams = {};
  for (const key of CAMPAIGN_KEYS) {
    const value = sanitizeCampaignValue(params?.[key]);
    if (value) result[key] = value;
  }
  return result;
}

export function freeSampleAttributionLines(input: {
  heardAbout?: string;
  campaign?: CampaignParams;
}): string[] {
  const lines: string[] = [];
  const heardAbout = input.heardAbout?.trim();
  if (heardAbout) lines.push(`How did you hear about us? ${heardAbout}`);
  const campaign = sanitizeCampaignParams(input.campaign);
  for (const key of CAMPAIGN_KEYS) {
    if (campaign[key]) lines.push(`${key}: ${campaign[key]}`);
  }
  return lines;
}
