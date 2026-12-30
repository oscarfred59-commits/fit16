import { useState } from 'react';
import videos from '../data/videos.json';
import { Icon } from './icons';
import { t } from '../i18n';

/** Shows a picture first. The YouTube player loads only after a tap, which saves mobile data. */
export function Video({ exerciseId }: { exerciseId: string }) {
  const [playing, setPlaying] = useState(false);
  const [noImage, setNoImage] = useState(false);
  const video = (videos as Record<string, { youtube: string; title: string; channel: string }>)[exerciseId];
  if (!video) return null;
  if (playing) {
    return (
      <div className="video">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.youtube}?autoplay=1&playsinline=1&rel=0`}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }
  return (
    <button className="video" onClick={() => setPlaying(true)} aria-label={t('Play video: {0}', video.title)}>
      {!noImage && <img src={`https://i.ytimg.com/vi/${video.youtube}/hqdefault.jpg`} alt="" loading="lazy" onError={() => setNoImage(true)} />}
      <span className="play">
        <i><Icon name="play" size={30} /></i>
        <span className="small">{noImage ? t('Video needs internet') : video.channel}</span>
      </span>
    </button>
  );
}
