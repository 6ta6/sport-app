type PlayerOptions = { events: { onReady: () => void; onError: () => void } };
type Player = { destroy: () => void };
type YouTubeApi = { Player: new (frame: HTMLIFrameElement, options: PlayerOptions) => Player };
type YouTubeWindow = Window & { YT?: YouTubeApi; onYouTubeIframeAPIReady?: () => void };

let apiRequest: Promise<YouTubeApi> | undefined;

function loadYouTubeApi() {
  const browser = window as YouTubeWindow;
  if (browser.YT?.Player) return Promise.resolve(browser.YT);
  if (apiRequest) return apiRequest;

  apiRequest = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timer = window.setTimeout(fail, 10_000);

    function cleanup() {
      window.clearTimeout(timer);
      script.onerror = null;
      delete browser.onYouTubeIframeAPIReady;
    }

    function fail() {
      cleanup();
      script.remove();
      reject(new Error('YouTube IFrame API is unavailable'));
    }

    browser.onYouTubeIframeAPIReady = () => {
      if (!browser.YT?.Player) {
        fail();
        return;
      }
      cleanup();
      resolve(browser.YT);
    };
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = fail;
    document.head.append(script);
  });
  apiRequest.catch(() => { apiRequest = undefined; });
  return apiRequest;
}

export function mountYouTubeIframe(
  host: HTMLDivElement,
  video: { id: string; language: 'ru' | 'en'; title: string },
  events: PlayerOptions['events'],
) {
  let player: Player | undefined;
  let disposed = false;
  let timer: number | undefined;

  function fail() {
    window.clearTimeout(timer);
    if (!disposed) events.onError();
  }

  void loadYouTubeApi().then((api) => {
    if (disposed) return;

    const options = new URLSearchParams({
      enablejsapi: '1',
      origin: window.location.origin,
      playsinline: '1',
      hl: video.language,
    });
    const frame = document.createElement('iframe');
    frame.title = video.title;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(video.id) + '?' + options;
    host.append(frame);
    timer = window.setTimeout(fail, 15_000);
    player = new api.Player(frame, {
      events: {
        onReady: () => {
          window.clearTimeout(timer);
          if (!disposed) events.onReady();
        },
        onError: fail,
      },
    });
  }).catch(fail);

  return () => {
    disposed = true;
    window.clearTimeout(timer);
    player?.destroy();
    host.replaceChildren();
  };
}
