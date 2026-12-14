import { useCallback, useEffect, useRef, useState } from 'react';

let apiPromise;
const loadApi = () => {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise(resolve => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        resolve(window.YT);
      };
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    });
  }
  return apiPromise;
};

/**
 * A chromeless YouTube player mounted into `hostRef`.
 * Starts muted (browsers only allow muted autoplay) and reports time, so the
 * page can draw its own controls.
 */
export default function useYouTube(hostRef, videoId, { onEnded } = {}) {
  const player = useRef(null);
  const endedRef = useRef(onEnded);
  const [state, setState] = useState({
    ready: false,
    playing: false,
    muted: true,
    volume: 70,
    time: 0,
    duration: 0,
    error: null,
  });
  const patch = useCallback(p => setState(s => ({ ...s, ...p })), []);

  useEffect(() => {
    endedRef.current = onEnded;
  }, [onEnded]);

  // Create the player once.
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    loadApi().then(YT => {
      if (cancelled || !hostRef.current) return;
      const mount = document.createElement('div');
      hostRef.current.appendChild(mount);
      player.current = new YT.Player(mount, {
        videoId,
        host: 'https://www.youtube-nocookie.com',
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: e => {
            e.target.setVolume(70);
            e.target.playVideo();
            patch({ ready: true, duration: e.target.getDuration() || 0 });
          },
          onStateChange: e => {
            const S = YT.PlayerState;
            if (e.data === S.PLAYING) patch({ playing: true, error: null, duration: e.target.getDuration() || 0 });
            else if (e.data === S.PAUSED || e.data === S.CUED) patch({ playing: false });
            else if (e.data === S.ENDED) {
              patch({ playing: false });
              endedRef.current?.();
            }
          },
          onError: e => patch({ error: e.data, playing: false }),
        },
      });
      timer = window.setInterval(() => {
        const p = player.current;
        if (p?.getCurrentTime) patch({ time: p.getCurrentTime() || 0 });
      }, 250);
    });
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      player.current?.destroy?.();
      player.current = null;
    };
    // The player is created once; later ids are loaded below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch videos without rebuilding the player.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const p = player.current;
    if (!p?.loadVideoById) return;
    patch({ time: 0, duration: 0, error: null });
    p.loadVideoById(videoId);
  }, [videoId, patch]);

  const controls = {
    play: () => player.current?.playVideo?.(),
    pause: () => player.current?.pauseVideo?.(),
    seek: seconds => {
      player.current?.seekTo?.(seconds, true);
      patch({ time: seconds });
    },
    setMuted: muted => {
      const p = player.current;
      if (!p) return;
      if (muted) p.mute();
      else p.unMute();
      patch({ muted });
    },
    setVolume: volume => {
      const p = player.current;
      if (!p) return;
      p.setVolume(volume);
      if (volume === 0) p.mute();
      else p.unMute();
      patch({ volume, muted: volume === 0 });
    },
  };

  return [state, controls];
}
