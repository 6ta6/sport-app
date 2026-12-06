type PlayerOptions = {
  events: {
    onReady: () => void;
    onStateChange: () => void;
    onAutoplayBlocked: () => void;
    onError: (event: { data: number }) => void;
  };
};
type Player = { destroy: () => void };
type YouTubeApi = { Player: new (frame: HTMLIFrameElement, options: PlayerOptions) => Player };
type YouTubeWindow = Window & { YT?: YouTubeApi; onYouTubeIframeAPIReady?: () => void };
type IframeEvents = {
  onAvailable: () => void;
  onSlow: () => void;
  onError: (error: { source: 'api' } | { source: 'player'; code?: number }) => void;
};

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
  events: IframeEvents,
) {
  let frame: HTMLIFrameElement | undefined;
  let player: Player | undefined;
  let disposed = false;
  let failed = false;
  let timer: number | undefined;

  function available() {
    window.clearTimeout(timer);
    if (!disposed && !failed) events.onAvailable();
  }

  void loadYouTubeApi().then((api) => {
    if (disposed) return;

    const options = new URLSearchParams({
      enablejsapi: '1',
      origin: window.location.origin,
      playsinline: '1',
      hl: video.language,
    });
    frame = document.createElement('iframe');
    frame.title = video.title;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(video.id) + '?' + options;
    frame.addEventListener('load', available, { once: true });
    host.append(frame);
    // The preview can be interactive before the Player API reports readiness.
    // A slow response offers a retry while leaving the iframe available.
    timer = window.setTimeout(events.onSlow, 15_000);
    player = new api.Player(frame, {
      events: {
        onReady: available,
        onStateChange: available,
        onAutoplayBlocked: available,
        onError: ({ data }) => {
          if (disposed || failed) return;
          failed = true;
          window.clearTimeout(timer);
          console.warn('[Sport-App YouTube] Player error', data);
          events.onError({ source: 'player', code: data });
        },
      },
    });
  }).catch((error: unknown) => {
    if (disposed) return;
    failed = true;
    window.clearTimeout(timer);
    console.warn('[Sport-App YouTube] IFrame API initialization failed', error);
    events.onError({ source: frame ? 'player' : 'api' });
  });

  return () => {
    disposed = true;
    window.clearTimeout(timer);
    frame?.removeEventListener('load', available);
    player?.destroy();
    host.replaceChildren();
  };
}
