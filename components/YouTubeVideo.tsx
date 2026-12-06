'use client';

import { Capacitor, registerPlugin } from '@capacitor/core';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { youtubeVideoId, youtubeWatchUrl } from '@/lib/youtube';
import { mountYouTubeIframe } from '@/lib/youtube-iframe';
import FitnessIcon from '@/components/ui/FitnessIcon';

const nativePlayer = registerPlugin<{
  open(options: {
    videoId: string; language: 'ru' | 'en'; title: string; close: string; loading: string;
    error: string; retry: string; external: string;
  }): Promise<void>;
}>('SportAppYouTube');

type VideoState = 'idle' | 'loading' | 'ready' | 'slow' | 'failed' | 'player-error' | 'embed-unavailable';

export default function YouTubeVideo({ url, title }: { url: string; title: string }) {
  const id = youtubeVideoId(url);
  if (!id) return null;
  return <Video key={id} id={id} title={title} />;
}

function Video({ id, title }: { id: string; title: string }) {
  const { language, t } = useLanguage();
  const [state, setState] = useState<VideoState>('idle');
  const [attempt, setAttempt] = useState(0);
  const frameHost = useRef<HTMLDivElement>(null);
  const usesNativePlayer = Capacitor.getPlatform() === 'ios';
  const showsFrame = !usesNativePlayer && state !== 'idle' && state !== 'failed';
  const hasError = state === 'failed' || state === 'player-error' || state === 'embed-unavailable';

  useEffect(() => {
    if (!showsFrame || !frameHost.current) return;
    return mountYouTubeIframe(frameHost.current, { id, language, title }, {
      onAvailable: () => setState('ready'),
      onSlow: () => setState('slow'),
      onError: (failure) => {
        if (failure.source === 'api') {
          setState('failed');
        } else {
          setState(failure.code === 101 || failure.code === 150 ? 'embed-unavailable' : 'player-error');
        }
      },
    });
  }, [attempt, id, language, showsFrame, title]);

  async function play() {
    setState('loading');
    if (!usesNativePlayer) {
      setAttempt((previous) => previous + 1);
      return;
    }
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
      {showsFrame && <div ref={frameHost} className="fitness-video__frame" />}
      {state === 'loading' && <p role="status" className="fitness-copy">{t('video.loading')}</p>}
      {hasError && (
        <p role="alert" className="fitness-copy">{t(state === 'embed-unavailable' ? 'video.embedUnavailable' : 'video.error')}</p>
      )}
      <div className="fitness-video__actions">
        {(state === 'idle' || state === 'slow' || hasError) && (
          <button type="button" onClick={play} className="fitness-button">
            <FitnessIcon name="play" />
            {t(state === 'idle' ? 'video.play' : 'video.retry')}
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
