export type SocialPlatformId = "facebook" | "instagram" | "tiktok";

export interface SocialPlatformDefinition {
  id: SocialPlatformId;
  name: string;
  accountType: string;
  description: string;
  plannedMetrics: readonly string[];
  setupNotes: readonly string[];
  developerApp: string;
  serverVariables: readonly string[];
  credentialNote: string;
}

/** Read-only account analytics targets for the connection framework. */
export const SOCIAL_PLATFORMS: readonly SocialPlatformDefinition[] = [
  {
    id: "facebook",
    name: "Facebook",
    accountType: "Facebook Page",
    description: "Bring Page-level and post-level performance into the business dashboard.",
    plannedMetrics: ["Reach and impressions", "Reactions and comments", "Shares and clicks", "Page audience"],
    setupNotes: ["Meta developer app", "Page permissions and app review", "A Page the user manages"],
    developerApp: "Meta developer app",
    serverVariables: ["META_APP_ID", "META_APP_SECRET"],
    credentialNote: "Facebook and Instagram share Meta app credentials. Each business account still authorizes access separately.",
  },
  {
    id: "instagram",
    name: "Instagram",
    accountType: "Professional account",
    description: "Compare eligible business or creator content with the rest of the campaign results.",
    plannedMetrics: ["Reach and views", "Likes and comments", "Shares and saves", "Account audience"],
    setupNotes: ["Meta developer app", "Professional account authorization", "Approved insights permissions"],
    developerApp: "Meta developer app",
    serverVariables: ["META_APP_ID", "META_APP_SECRET"],
    credentialNote: "Facebook and Instagram share Meta app credentials. Each business account still authorizes access separately.",
  },
  {
    id: "tiktok",
    name: "TikTok",
    accountType: "Authorized TikTok account",
    description: "Bring the account's eligible videos and performance into the same reporting view.",
    plannedMetrics: ["Video views", "Likes and comments", "Shares", "Account statistics when approved"],
    setupNotes: ["TikTok developer app", "Login Kit and API product approval", "Approved scopes and redirect URL"],
    developerApp: "TikTok developer app",
    serverVariables: ["TIKTOK_CLIENT_KEY", "TIKTOK_CLIENT_SECRET"],
    credentialNote: "The client secret stays on the server. A user grants account access through TikTok's authorization flow.",
  },
] as const;
