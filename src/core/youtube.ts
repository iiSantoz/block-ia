const HOSTS = /^(?:www\.|m\.|music\.)?youtube\.com$/;
/** acha um vídeo do YouTube num link ou num texto compartilhado */
export function parseYouTube(text: string): { id: string; url: string } | null {
  for (const word of text.trim().split(/\s+/)) {
    let u: URL;
    try { u = new URL(/^https?:\/\//i.test(word) ? word : 'https://' + word); } catch { continue; }
    const seg = u.pathname.split('/').filter(Boolean);
    const id = u.hostname === 'youtu.be' ? seg[0] : HOSTS.test(u.hostname) ? (['shorts', 'live', 'embed'].includes(seg[0]) ? seg[1] : u.searchParams.get('v')) : null;
    if (id && /^[\w-]{11}$/.test(id)) return { id, url: `https://www.youtube.com/watch?v=${id}` };
  }
  return null;
}
