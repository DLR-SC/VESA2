import repoPresets from './repoPresets.json';

// Shows the source the user picked instead of our internal harvest URL, external proxies stay as typed
const RELATIVE_BASE = 'http://self.invalid';
const SELF_HOSTS = new Set(['self.invalid', '127.0.0.1', 'localhost']);
const PRESETS = repoPresets as { label: string; proxyPath?: string }[];

export const sourceLabel = (url: string): string => {
  let u: URL;
  try { u = new URL(url, RELATIVE_BASE); } catch { return url; }
  if (!SELF_HOSTS.has(u.hostname)) return url;

  const source = u.searchParams.get('source');
  if (u.pathname === '/oai/records' && source) {
    const set = u.searchParams.get('set');
    return set ? `${source} (set: ${set})` : source;
  }
  const preset = PRESETS.find((p) => p.proxyPath && u.pathname.startsWith(p.proxyPath));
  return preset ? `${preset.label} (bundled proxy)` : url;
};
