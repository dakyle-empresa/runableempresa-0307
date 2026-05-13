export function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

export function formatDelta(delta: number, isPercent = false): string {
  const sign = delta >= 0 ? "+" : "";
  if (isPercent) return `${sign}${delta.toFixed(2)}%`;
  return `${sign}${formatNumber(delta)}`;
}

export const PLATFORM_ICONS: Record<string, string> = {
  "Instagram": "📸",
  "Twitter/X": "𝕏",
  "Facebook": "f",
  "LinkedIn": "in",
  "TikTok": "♪",
  "YouTube": "▶",
  "Pinterest": "P",
};

export const PLATFORM_COLORS: Record<string, string> = {
  "Instagram": "#E1306C",
  "Twitter/X": "#1DA1F2",
  "Facebook": "#1877F2",
  "LinkedIn": "#0A66C2",
  "TikTok": "#010101",
  "YouTube": "#FF0000",
  "Pinterest": "#E60023",
};
