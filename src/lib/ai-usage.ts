
export type UsageLog = {
  timestamp: number;
  model: string;
  promptTokens: number;
  completionTokens: number;
};

export const USAGE_HISTORY_KEY = 'barakah-ai-usage-history';
const MAX_USAGE_ENTRIES = 200;

export function recordUsage(entry: UsageLog) {
  try {
    const existing: UsageLog[] = JSON.parse(localStorage.getItem(USAGE_HISTORY_KEY) || '[]');
    const updated = [...existing, entry].slice(-MAX_USAGE_ENTRIES);
    localStorage.setItem(USAGE_HISTORY_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Failed to record AI usage:', error);
  }
}
