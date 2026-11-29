export type SocialPlatformId = "youtube" | "x" | "facebook" | "instagram" | "tiktok";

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
    id: "youtube",
    name: "YouTube",
    accountType: "YouTube channel",
    description: "Keep the channel that powers TrendPilot's trend discovery in the cross-channel reporting plan.",
    plannedMetrics: ["Video views", "Likes and comments", "Shares", "Subscribers gained"],
    setupNotes: ["Google Cloud project", "YouTube Analytics API", "Channel owner OAuth authorization"],
    developerApp: "Google OAuth app for YouTube Analytics",
    serverVariables: ["YOUTUBE_ANALYTICS_CLIENT_ID", "YOUTUBE_ANALYTICS_CLIENT_SECRET"],
    credentialNote: "The existing YOUTUBE_API_KEY is only for public trend discovery. Channel analytics require a separate owner-authorized OAuth flow.",
  },
  {
    id: "x",
    name: "X",
    accountType: "Authorized X account",
    description: "Include post and account performance from X in the same business reporting view.",
    plannedMetrics: ["Post impressions", "Likes and replies", "Reposts and bookmarks", "Profile visits"],
    setupNotes: ["X developer app", "API access for the required endpoints", "User OAuth authorization and approved scopes"],
    developerApp: "X developer app",
    serverVariables: ["X_CLIENT_ID", "X_CLIENT_SECRET"],
    credentialNote: "API access and available metrics depend on X's current product access and approved scopes. Credentials remain placeholders until secure OAuth storage is implemented.",
  },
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
