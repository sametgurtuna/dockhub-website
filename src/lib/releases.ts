import { marked } from 'marked';

const api = 'https://api.github.com/repos/sametgurtuna/DockHub/releases?per_page=100';

export interface Release {
  tag: string;
  version: string;
  name: string;
  date: Date;
  beta: boolean;
  url: string;
  html: string;
}

interface ApiRelease {
  tag_name: string;
  name: string | null;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  html_url: string;
}

/**
 * The part of a release's notes worth showing here. The title heading and the download section repeat what the page
 * already says. Beta notes carry every earlier beta's changes too, so a beta shows only its newest "Changes since"
 * section; the earlier betas have their own entries.
 */
export function trimNotes(body: string, beta: boolean): string {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  // Drop a leading "### DockHub 1.1.0 beta 6" style title.
  while (lines.length && lines[0].trim() === '') lines.shift();
  if (lines.length && /^#{1,3}\s+DockHub\b/i.test(lines[0])) lines.shift();
  let text = lines.join('\n');

  // Cut the download section and anything after it.
  text = text.replace(/\n#{2,4}\s+Download[\s\S]*$/i, '');

  if (beta) {
    const start = text.search(/^#{3,4}\s+Changes since\b/im);
    if (start >= 0) {
      const rest = text.slice(start);
      const firstLineEnd = rest.indexOf('\n');
      const after = firstLineEnd < 0 ? '' : rest.slice(firstLineEnd + 1);
      const end = after.search(/^(#{1,4}\s|---\s*$)/m);
      text = rest.slice(0, firstLineEnd + 1) + (end < 0 ? after : after.slice(0, end));
    }
  }
  return text.replace(/\n-{3,}\s*$/g, '').trim();
}

/** "v1.1.0-beta.6" to "1.1 beta 6", "v1.0.2" to "1.0.2". */
export function versionLabel(tag: string): string {
  const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([a-z]+)\.?(\d+)?)?/i.exec(tag);
  if (!m) return tag;
  const [, major, minor, patch, label, n] = m;
  if (!label) return `${major}.${minor}.${patch}`;
  const core = patch === '0' ? `${major}.${minor}` : `${major}.${minor}.${patch}`;
  return `${core} ${label.toLowerCase()}${n ? ` ${n}` : ''}`;
}

/**
 * The published releases, newest first, read from GitHub when the site is built. A failed read gives an empty list
 * (the page then points to GitHub) rather than a failed build.
 */
export async function loadReleases(): Promise<Release[]> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'dockhub-website-build' };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  let data: ApiRelease[];
  try {
    const res = await fetch(api, { headers });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    data = (await res.json()) as ApiRelease[];
  } catch (err) {
    console.warn(`[changelog] Could not read the releases: ${err}`);
    return [];
  }
  return data
    .filter((r) => !r.draft && r.published_at)
    .map((r) => {
      const notes = trimNotes(r.body ?? '', r.prerelease);
      return {
        tag: r.tag_name,
        version: versionLabel(r.tag_name),
        name: r.name ?? r.tag_name,
        date: new Date(r.published_at!),
        beta: r.prerelease,
        url: r.html_url,
        html: notes ? (marked.parse(notes, { async: false, gfm: true }) as string) : '',
      };
    })
    .sort((a, b) => compareTags(b.tag, a.tag));
}

/**
 * Orders tags as versions: 1.1.0-beta.7 after 1.1.0-beta.6, and 1.1.0 after both. Publish dates are not used, since
 * an older release edited and published again would jump to the top.
 */
export function compareTags(a: string, b: string): number {
  const parse = (tag: string) => {
    const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.]+))?/.exec(tag);
    return m ? { nums: [+m[1], +m[2], +m[3]], pre: m[4] ?? '' } : { nums: [0, 0, 0], pre: tag };
  };
  const x = parse(a);
  const y = parse(b);
  for (let i = 0; i < 3; i++) if (x.nums[i] !== y.nums[i]) return x.nums[i] - y.nums[i];
  if (!x.pre || !y.pre) return x.pre ? -1 : y.pre ? 1 : 0;
  const xs = x.pre.split('.');
  const ys = y.pre.split('.');
  for (let i = 0; i < Math.max(xs.length, ys.length); i++) {
    if (xs[i] === undefined) return -1;
    if (ys[i] === undefined) return 1;
    const xn = /^\d+$/.test(xs[i]);
    const yn = /^\d+$/.test(ys[i]);
    if (xn && yn && +xs[i] !== +ys[i]) return +xs[i] - +ys[i];
    if (xn !== yn) return xn ? -1 : 1;
    if (!xn && xs[i] !== ys[i]) return xs[i] < ys[i] ? -1 : 1;
  }
  return 0;
}
