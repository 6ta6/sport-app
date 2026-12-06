'use client';

import { Capacitor, registerPlugin } from '@capacitor/core';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { youtubeVideoId, youtubeWatchUrl } from '@/lib/youtube';
import FitnessIcon from '@/components/ui/FitnessIcon';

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
    <div className="fitness-video">
      {showsFrame && (
        <iframe
          ref={frame}
          src={'/youtube-player.html?' + new URLSearchParams({ v: id, hl: language })}
          title={title}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="fitness-video__frame"
        />
      )}
      {state === 'loading' && <p role="status" className="fitness-copy">{t('video.loading')}</p>}
      {state === 'failed' && <p role="alert" className="fitness-copy">{t('video.error')}</p>}
      <div className="fitness-video__actions">
        {(state === 'idle' || state === 'failed') && (
          <button type="button" onClick={play} className="fitness-button">
            <FitnessIcon name="play" />
            {t(state === 'failed' ? 'video.retry' : 'video.play')}
          </button>
        )}
        <a
          href={youtubeWatchUrl(id)}
          target="_blank"
          rel="noopener"
          referrerPolicy="strict-origin-when-cross-origin"
          className="fitness-back"
        >
          {t('exercise.watchOnYoutube')}
        </a>
      </div>
    </div>
  );
}
