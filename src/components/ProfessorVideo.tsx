import { useEffect, useRef, useState } from 'react';
import track from '@/assets/professor-video/track';
import poster from '@/assets/professor-video/poster.jpg';
import type { SophieSpeech } from '@/lib/sophieAudioPlayer';
import { clipEnvelope, cueAt, ENVELOPE_FPS, nextMouth, type MouthLevel } from '@/lib/sophieLipSync';
import { isUrgent, MOUTH_CLIPS, nextClip, type Clip, type Director, type TutorMode } from '@/lib/professorClips';
import { CUE_POSES, easePose, isRest, LIP, REGION, renderMouth, REST, type MouthPose } from '@/lib/mouthWarp';
import { TUTOR_NAME } from '@/lib/sophieStage';

export type { TutorMode } from '@/lib/professorClips';

const byName = (files: Record<string, string>, prefix = '') => Object.fromEntries(Object.entries(files)
  .map(([path, url]) => [path.split('/').pop()!.replace(/\.\w+$/, '').replace(prefix, ''), url]));
const CLIPS = byName(import.meta.glob<string>('@/assets/professor-video/*.mp4', { eager: true, import: 'default' }));
const CLIP_NAMES = Object.keys(track.clips) as Clip[];
const OPEN_CUES = ['D', 'C', 'E'];  // variety when only loudness is known
const DISSOLVE_MS = 280;
const HAVE_CURRENT_DATA = 2;

function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => window.matchMedia?.(query).matches ?? false);
  useEffect(() => {
    const media = window.matchMedia?.(query);
    if (!media) return;
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

/**
 * The professor as looping video clips (body, gestures, blinks). While he speaks, his own mouth in the frame
 * is animated (jaw, lips, opening) from the voice's timed mouth shapes; see mouthWarp.ts.
 * Clips share their first and last frame, so they chain without cuts; urgent changes dissolve quickly.
 * `focus="face"` anchors the top of the frame (head and shoulders) for small boxes.
 *
 * Rendering: every frame is composed on ONE canvas. The current clip frame is copied at full size into an
 * offscreen canvas, the animated mouth is read from and written back into that same canvas, and the result is
 * scaled onto the visible canvas. Browsers convert video colours differently for on-screen playback and for
 * canvas reads, so a mouth patch drawn over a playing <video> showed as a darker box; here every visible pixel
 * takes the same path, and the mouth is always on the exact frame shown. The <video> elements only decode.
 */
export function ProfessorVideo({ mode, speech, greet = false, focus = 'body' }: {
  mode: TutorMode; speech: SophieSpeech; greet?: boolean; focus?: 'body' | 'face';
}) {
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const videos = useRef<Partial<Record<Clip, HTMLVideoElement | null>>>({});
  const live = useRef({ mode, speech, reduced });
  live.current = { mode, speech, reduced };
  const anchorY = focus === 'face' ? 0 : 0.5;

  useEffect(() => {
    if (reduced) return;
    const canvas = screen.current;
    const element = box.current;
    if (!canvas || !element) return;
    const view = canvas.getContext('2d');
    // Full-size frame buffer. CPU-backed, since the mouth region is read back from it on every spoken frame.
    const frame = document.createElement('canvas');
    frame.width = track.width;
    frame.height = track.height;
    const frameContext = frame.getContext('2d', { willReadFrequently: true });
    if (!view || !frameContext) return;
    const output = frameContext.createImageData(REGION.width, REGION.height);

    // Size the visible canvas to the box in device pixels; the frame is mapped like object-fit: cover.
    let fit = { scale: 1, x: 0, y: 0 };
    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      const s = Math.max(canvas.width / track.width, canvas.height / track.height);
      fit = { scale: s, x: (canvas.width - track.width * s) / 2, y: (canvas.height - track.height * s) * anchorY };
      view.imageSmoothingQuality = 'high';
      lastDrawn = '';  // force a redraw at the new size
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);

    let director: Director = { greetPending: greet, modeClipDone: false, cycle: 0 };
    let active: Clip = 'idle';
    let fading: { from: Clip; start: number } | null = null;
    let lastMode = live.current.mode;
    let wasSpeaking = false;
    let raf = 0;
    let mouthLevel: MouthLevel = 'closed';
    let openCue = 0;
    let pose: MouthPose = REST;
    let last = performance.now();
    let envelope: Float32Array | null = null;
    let envelopeClip = '';
    let lastDrawn = '';
    measure();

    const show = (clip: Clip, dissolve: boolean) => {
      const next = videos.current[clip];
      if (!next) return;
      const previous = active;
      next.currentTime = 0;
      void next.play().catch(() => {});
      fading = dissolve && previous !== clip ? { from: previous, start: performance.now() } : null;
      if (!fading && previous !== clip) videos.current[previous]?.pause();
      active = clip;
    };

    const advance = (dissolve: boolean) => {
      const { speech: s, mode: m } = live.current;
      const choice = nextClip(director, Boolean(s), m);
      director = choice.state;
      show(choice.clip, dissolve);
    };

    const onEnded = (event: Event) => {
      if (event.target === videos.current[active]) advance(false);
    };
    const elements = videos.current;
    for (const clip of CLIP_NAMES) elements[clip]?.addEventListener('ended', onEnded);
    advance(false);

    const tick = () => {
      const { speech: s, mode: m } = live.current;
      const speaking = Boolean(s);
      const modeChanged = m !== lastMode;
      if (modeChanged) director = { ...director, modeClipDone: false, cycle: 0 };
      if (isUrgent(active, speaking, wasSpeaking, modeChanged)) advance(true);
      lastMode = m;
      wasSpeaking = speaking;

      const now = performance.now();
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const video = videos.current[active];
      const clipTrack = track.clips[active];
      const frameIndex = video ? Math.min(clipTrack.frames - 1, Math.floor(video.currentTime * clipTrack.fps)) : 0;
      const offset = clipTrack.offsets[frameIndex] as readonly number[] | null;

      // Mouth: only while audio is audible, only on clips where the mouth is in view.
      let cue = 'X';
      if (s?.cues?.length && MOUTH_CLIPS.has(active) && offset) {
        cue = cueAt(s.cues, s.audio.currentTime) ?? 'X';  // timed shapes from the audio itself
      } else if (s && MOUTH_CLIPS.has(active) && offset) {
        if (envelopeClip !== s.clip) {
          envelopeClip = s.clip;
          envelope = null;
          clipEnvelope(s.clip).then(e => { if (envelopeClip === s.clip) envelope = e; });
        }
        const at = s.audio.currentTime;
        const level = envelope ? envelope[Math.min(envelope.length - 1, Math.floor(at * ENVELOPE_FPS))] ?? 0
          : Math.floor(at * 6) % 2 ? 0.35 : 0;
        const next = nextMouth(level, mouthLevel);
        if (next === 'open' && mouthLevel !== 'open') openCue = (openCue + 1) % OPEN_CUES.length;
        mouthLevel = next;
        cue = next === 'open' ? OPEN_CUES[openCue] : next === 'half' ? 'B' : 'X';
      } else mouthLevel = 'closed';
      pose = easePose(pose, s ? CUE_POSES[cue] ?? REST : REST, dt);

      // Compose the frame. Skip the work when nothing visible changed (the clips run at 24 fps, the screen faster).
      const fadeT = fading ? Math.min(1, (now - fading.start) / DISSOLVE_MS) : 1;
      const from = fading ? videos.current[fading.from] : null;
      const mouthOn = Boolean(video && offset && !isRest(pose));
      const key = `${active}:${video?.currentTime}:${fadeT}:${from?.currentTime}:${mouthOn ? `${pose.opening.toFixed(3)},${pose.narrow.toFixed(3)},${pose.teeth.toFixed(2)}` : ''}`;
      if (video && video.readyState >= HAVE_CURRENT_DATA && key !== lastDrawn) {
        lastDrawn = key;
        frameContext.globalAlpha = 1;
        if (from && fadeT < 1 && from.readyState >= HAVE_CURRENT_DATA) {
          frameContext.drawImage(from, 0, 0, track.width, track.height);
          frameContext.globalAlpha = fadeT;
        }
        frameContext.drawImage(video, 0, 0, track.width, track.height);
        frameContext.globalAlpha = 1;
        if (mouthOn && offset) {
          const left = LIP.x + offset[0] + REGION.left;
          const top = LIP.y + offset[1] + REGION.top;
          const region = frameContext.getImageData(left, top, REGION.width, REGION.height);
          renderMouth(region.data, output.data, pose);
          frameContext.putImageData(output, left, top);
        }
        view.drawImage(frame, fit.x, fit.y, track.width * fit.scale, track.height * fit.scale);
        canvas.style.opacity = '1';
      }
      if (fading && fadeT >= 1) {
        const finished = fading.from;
        fading = null;
        if (finished !== active) videos.current[finished]?.pause();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      for (const clip of CLIP_NAMES) {
        const v = elements[clip];
        v?.removeEventListener('ended', onEnded);
        v?.pause();
      }
    };
  }, [greet, reduced, anchorY]);

  const objectPosition = focus === 'face' ? '50% 0%' : '50% 50%';
  return (
    <div ref={box} role="img" aria-label={`Avatar IA du ${TUTOR_NAME}`} className="relative h-full w-full overflow-hidden bg-[#e9d2bd]">
      <img src={poster} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition }} />
      {/* Decoders only: kept in the layout (under the canvas) so browsers keep them playing; never shown directly. */}
      {!reduced && CLIP_NAMES.map(clip => (
        <video key={clip} ref={el => { videos.current[clip] = el; }} src={CLIPS[clip]} muted playsInline preload="auto"
          aria-hidden className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition, opacity: 0 }} />
      ))}
      {!reduced && (
        <canvas ref={screen} aria-hidden className="absolute inset-0 z-10 h-full w-full" style={{ opacity: 0 }} />
      )}
    </div>
  );
}
