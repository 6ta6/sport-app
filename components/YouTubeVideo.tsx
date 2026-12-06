'use client';

import { Capacitor, registerPlugin } from '@capacitor/core';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { youtubeVideoId, youtubeWatchUrl } from '@/lib/youtube';

const nativePlayer = registerPlugin<{
  open(options: {
    videoId: string; language: 'ru' | 'en'; title: string; close: string; loading: string;
    error: string; retry: string; external: string;
  }): Promise<void>;
}>('SportAppYouTube');

type VideoState = 'idle' | 'loading' | 'ready' | 'failed';

export default function YouTubeVideo({ url, title }: { url: string; title: string }) {
  const id = youtubeVideoId(url);
  if (!id) return null;
  return <Video key={id} id={id} title={title} />;
}

function Video({ id, title }: { id: string; title: string }) {
  const { language, t } = useLanguage();
  const [state, setState] = useState<VideoState>('idle');
  const frame = useRef<HTMLIFrameElement>(null);
  const usesNativePlayer = Capacitor.getPlatform() === 'ios';
  const showsFrame = (state === 'loading' || state === 'ready') && !usesNativePlayer;

  useEffect(() => {
    if (!showsFrame) return;

    function receive(event: MessageEvent) {
      if (!frame.current || event.source !== frame.current.contentWindow || event.origin !== location.origin) return;
      if (event.data?.type === 'sport-app-youtube-ready') setState('ready');
      if (event.data?.type === 'sport-app-youtube-error') setState('failed');
    }

    window.addEventListener('message', receive);
    const timer = state === 'loading' ? window.setTimeout(() => setState('failed'), 17_000) : undefined;
    return () => {
      window.removeEventListener('message', receive);
      window.clearTimeout(timer);
    };
  }, [showsFrame, state]);

  async function play() {
    setState('loading');
    if (!usesNativePlayer) return;
    try {
      if (!Capacitor.isPluginAvailable('SportAppYouTube')) {
        setState('failed');
        return;
      }
      await nativePlayer.open({
        videoId: id,
        language,
        title,
        close: t('video.close'),
        loading: t('video.loading'),
        error: t('video.error'),
        retry: t('video.retry'),
        external: t('exercise.watchOnYoutube'),
      });
      setState('idle');
    } catch {
      setState('failed');
    }
  }

  return (
    <div className="mt-4">
      {showsFrame && (
        <iframe
          ref={frame}
          src={'/youtube-player.html?' + new URLSearchParams({ v: id, hl: language })}
          title={title}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="aspect-video min-h-[200px] w-full rounded-xl border border-gray-700"
        />
      )}
      {state === 'loading' && <p role="status" className="text-sm text-gray-400">{t('video.loading')}</p>}
      {state === 'failed' && <p role="alert" className="text-sm text-gray-400">{t('video.error')}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
        {(state === 'idle' || state === 'failed') && (
          <button type="button" onClick={play} className="min-h-11 rounded-xl bg-orange-500 px-4 font-medium text-white">
            {t(state === 'failed' ? 'video.retry' : 'video.play')}
          </button>
        )}
        <a
          href={youtubeWatchUrl(id)}
          target="_blank"
          rel="noopener"
          referrerPolicy="strict-origin-when-cross-origin"
          className="inline-flex min-h-11 items-center text-orange-400"
        >
          {t('exercise.watchOnYoutube')}
        </a>
      </div>
    </div>
  );
}
