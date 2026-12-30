// Plays each video loop only while it is on screen.
// With reduced motion nothing starts by itself: the still image stays, and videos
// placed in the text of a project page get a play button instead.
const videos = document.querySelectorAll<HTMLVideoElement>('.photo video, .photo-card video');

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  videos.forEach((video) => {
    if (video.closest('.photo-card')) video.controls = true;
  });
} else {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const video = entry.target as HTMLVideoElement;
      if (entry.isIntersecting) {
        // play() is rejected if the browser blocks it: the still image stays
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }
  });
  videos.forEach((video) => {
    // Browsers only allow automatic playback of muted videos
    video.muted = true;
    observer.observe(video);
  });
}
