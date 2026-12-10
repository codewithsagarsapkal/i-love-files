'use client';

import type { FFmpeg } from '@ffmpeg/ffmpeg';

/**
 * Real in-browser video container conversion (MOV <-> MP4) powered by ffmpeg.wasm.
 *
 * Strategy:
 *  1. Probe the input's codecs.
 *  2. If the codecs already fit the target container and the user kept "original" settings,
 *     remux with stream copy (no re-encode). This takes seconds and is lossless.
 *  3. Otherwise re-encode to H.264 + AAC (universally playable), applying resolution/quality/mute.
 */

export type VideoResolution = 'original' | '1080p' | '720p' | '480p';
export type VideoQuality = 'high' | 'medium' | 'low';
export type VideoTarget = 'mp4' | 'mov';

export interface ConvertOptions {
  target: VideoTarget;
  resolution: VideoResolution;
  quality: VideoQuality;
  mute: boolean;
  /** 0..100 */
  onProgress?: (percent: number) => void;
  onStatus?: (text: string) => void;
}

export interface ConvertResult {
  blob: Blob;
  /** true when the streams were copied without re-encoding */
  remuxed: boolean;
}

// ffmpeg.wasm keeps the whole file in memory; above ~1.8 GB browsers run out of memory.
export const MAX_VIDEO_BYTES = 1.8 * 1024 * 1024 * 1024;

const CORE_BASE = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';

let ffmpegPromise: Promise<FFmpeg> | null = null;

export function loadFFmpeg(): Promise<FFmpeg> {
  if (!ffmpegPromise) {
    ffmpegPromise = (async () => {
      const [{ FFmpeg }, { toBlobURL }] = await Promise.all([
        import('@ffmpeg/ffmpeg'),
        import('@ffmpeg/util'),
      ]);
      const ffmpeg = new FFmpeg();
      await ffmpeg.load({
        coreURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.wasm`, 'application/wasm'),
      });
      return ffmpeg;
    })().catch((err) => {
      ffmpegPromise = null; // allow retry after a network failure
      throw err;
    });
  }
  return ffmpegPromise;
}

const MP4_AUDIO_COPY = ['aac', 'mp3', 'alac', 'opus', 'ac3', 'eac3'];
const MOV_VIDEO_COPY = ['h264', 'hevc', 'mpeg4', 'prores', 'mjpeg'];
const MOV_AUDIO_COPY = ['aac', 'mp3', 'alac', 'ac3', 'pcm_s16le', 'pcm_s24le', 'pcm_s16be', 'pcm_f32le'];

// For MP4 we only stream-copy H.264 so the output plays everywhere (Windows, Android, TVs).
// HEVC (common in iPhone MOVs) gets re-encoded to H.264 for real compatibility.
const MP4_SAFE_VIDEO_COPY = ['h264'];

interface ProbeInfo {
  video: string | null;
  audio: string | null;
  durationSec: number;
}

async function probe(ffmpeg: FFmpeg, inputName: string): Promise<ProbeInfo> {
  const lines: string[] = [];
  const onLog = ({ message }: { message: string }) => lines.push(message);
  ffmpeg.on('log', onLog);
  try {
    // Exits with an error because no output is given; we only need the stream info in the logs.
    await ffmpeg.exec(['-hide_banner', '-i', inputName]);
  } catch {
    /* expected */
  } finally {
    ffmpeg.off('log', onLog);
  }

  const text = lines.join('\n');
  const video = /Stream #[^\n]*Video:\s*([a-z0-9_]+)/i.exec(text)?.[1]?.toLowerCase() ?? null;
  const audio = /Stream #[^\n]*Audio:\s*([a-z0-9_]+)/i.exec(text)?.[1]?.toLowerCase() ?? null;
  const dur = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(text);
  const durationSec = dur ? Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]) : 0;
  return { video, audio, durationSec };
}

const CRF: Record<VideoQuality, string> = { high: '20', medium: '24', low: '28' };
const HEIGHT: Record<Exclude<VideoResolution, 'original'>, number> = { '1080p': 1080, '720p': 720, '480p': 480 };

export async function convertVideo(file: File, opts: ConvertOptions): Promise<ConvertResult> {
  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error('This video is larger than 1.8 GB, which is more than a browser can process. Please trim or compress it first.');
  }

  opts.onStatus?.('Loading video engine (first time only)...');
  const ffmpeg = await loadFFmpeg();
  const { fetchFile } = await import('@ffmpeg/util');

  const inExt = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
  const inputName = `input_${Date.now()}.${inExt}`;
  const outputName = `output_${Date.now()}.${opts.target}`;

  opts.onStatus?.('Reading video...');
  await ffmpeg.writeFile(inputName, await fetchFile(file));

  const onProgress = ({ progress }: { progress: number }) => {
    if (Number.isFinite(progress)) opts.onProgress?.(Math.max(1, Math.min(99, Math.round(progress * 100))));
  };

  try {
    const info = await probe(ffmpeg, inputName);
    if (!info.video) throw new Error('No video stream found in this file. It may be damaged or not a real video.');

    const keepsSettings = opts.resolution === 'original' && opts.quality === 'high';
    const videoCopyList = opts.target === 'mp4' ? MP4_SAFE_VIDEO_COPY : MOV_VIDEO_COPY;
    const audioCopyList = opts.target === 'mp4' ? MP4_AUDIO_COPY : MOV_AUDIO_COPY;

    const copyVideo = keepsSettings && videoCopyList.includes(info.video);
    const args: string[] = ['-hide_banner', '-i', inputName, '-map', '0:v:0'];

    if (!opts.mute && info.audio) args.push('-map', '0:a:0?');

    if (copyVideo) {
      args.push('-c:v', 'copy');
      if (info.video === 'hevc') args.push('-tag:v', 'hvc1'); // makes HEVC play on Apple devices
    } else {
      const filters: string[] = [];
      if (opts.resolution !== 'original') {
        filters.push(`scale=-2:min(ih\\,${HEIGHT[opts.resolution]})`);
      }
      // H.264 yuv420p needs even dimensions
      filters.push('scale=trunc(iw/2)*2:trunc(ih/2)*2');
      args.push(
        '-vf', filters.join(','),
        '-c:v', 'libx264',
        '-preset', 'ultrafast',
        '-crf', CRF[opts.quality],
        '-pix_fmt', 'yuv420p',
      );
    }

    if (opts.mute || !info.audio) {
      args.push('-an');
    } else if (copyVideo && audioCopyList.includes(info.audio)) {
      args.push('-c:a', 'copy');
    } else {
      args.push('-c:a', 'aac', '-b:a', opts.quality === 'low' ? '96k' : '160k');
    }

    if (opts.target === 'mp4') args.push('-movflags', '+faststart');
    args.push(outputName);

    opts.onStatus?.(copyVideo ? 'Converting (fast mode, no quality loss)...' : 'Encoding video... this can take a while for long videos');
    ffmpeg.on('progress', onProgress);
    const code = await ffmpeg.exec(args);
    if (code !== 0) throw new Error('Video conversion failed. The file may be damaged or use an unsupported codec.');

    const data = await ffmpeg.readFile(outputName);
    if (typeof data === 'string' || data.byteLength === 0) {
      throw new Error('Video conversion produced an empty file.');
    }
    const blob = new Blob([new Uint8Array(data)], { type: opts.target === 'mp4' ? 'video/mp4' : 'video/quicktime' });
    opts.onProgress?.(100);
    return { blob, remuxed: copyVideo };
  } finally {
    ffmpeg.off('progress', onProgress);
    await ffmpeg.deleteFile(inputName).catch(() => {});
    await ffmpeg.deleteFile(outputName).catch(() => {});
  }
}
