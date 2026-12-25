'use client';

const activeVideos = new Set<HTMLVideoElement>();

/**
 * Registers an actively playing video element and pauses every other playing video
 * so multiple videos never compete for bandwidth, audio, or decoding.
 */
export function registerActiveVideo(video: HTMLVideoElement): void {
  activeVideos.forEach((other) => {
    if (other !== video && !other.paused) {
      try {
        other.pause();
      } catch {
        // Ignore pause errors on detached elements
      }
    }
  });
  activeVideos.add(video);
}

/**
 * Unregisters a video element on pause or unmount.
 */
export function unregisterActiveVideo(video: HTMLVideoElement): void {
  activeVideos.delete(video);
}

/**
 * Pauses all currently playing videos (optionally excluding one).
 */
export function pauseAllVideos(except?: HTMLVideoElement | null): void {
  activeVideos.forEach((video) => {
    if (video !== except && !video.paused) {
      try {
        video.pause();
      } catch {
        // Ignore
      }
    }
  });
}
