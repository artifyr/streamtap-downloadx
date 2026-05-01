import { ExtractedItem } from "../types";

export const PROXIES = [
  (url: string) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
  (url: string) => `https://corsproxy.io/?url=${encodeURIComponent(url)}`,
  (url: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`
];

export function extractVideoInfo(html: string): Omit<ExtractedItem, "success" | "error"> | null {
  try {
    if (html.startsWith('{') && html.includes('"contents":')) {
      html = JSON.parse(html).contents;
    }

    const noRobotPattern = /document\.getElementById\('norobotlink'\)\.innerHTML\s*=\s*(.+?);/i;
    const noRobotMatch = html.match(noRobotPattern);

    if (!noRobotMatch) return null;

    const content = noRobotMatch[1];
    const tokenPattern = /token=([^&']+)/i;
    const tokenMatch = content.match(tokenPattern);
    
    if (!tokenMatch) return null;
    const token = tokenMatch[1];

    const stPattern = /id\s*=\s*["']ideoooolink["']/i;
    const stMatch = html.match(stPattern);
    if (!stMatch) return null;

    const startTagEnd = html.indexOf('>', stMatch.index!) + 1;
    const endTagStart = html.indexOf('<', startTagEnd);
    const streamtapePart = html.substring(startTagEnd, endTagStart).trim();

    if (!streamtapePart) return null;

    const directLink = `https:/${streamtapePart}&token=${token}&dl=1s`;
    const titleMatch = html.match(/<meta name="og:title" content="(.*?)">/i) || 
                       html.match(/<title>(.*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(' - Streamtape.com', '').trim() : 'Video_' + Math.random().toString(36).substr(2, 5);

    return { title, directLink };
  } catch (e) {
    console.error("Extraction error:", e);
    return null;
  }
}
