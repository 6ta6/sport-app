const webHosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);
const embedHosts = new Set(['youtube-nocookie.com', 'www.youtube-nocookie.com']);
const videoIdPattern = /^[A-Za-z0-9_-]{11}$/;

export function youtubeVideoId(value: string) {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;

  const [, first, second] = url.pathname.split('/');
  let id: string | null = null;
  if (url.hostname === 'youtu.be') {
    id = first;
  } else if (webHosts.has(url.hostname)) {
    if (url.pathname === '/watch') id = url.searchParams.get('v');
    if (first === 'embed' || first === 'shorts') id = second;
  } else if (embedHosts.has(url.hostname) && first === 'embed') {
    id = second;
  }
  return id?.length === 11 && videoIdPattern.test(id) ? id : null;
}

export function youtubeWatchUrl(id: string) {
  return 'https://www.youtube.com/watch?v=' + encodeURIComponent(id);
}
