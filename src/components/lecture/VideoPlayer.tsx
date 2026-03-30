"use client";

import { useState, useCallback } from "react";
import { extractYouTubeId } from "@/lib/utils";
import { Play } from "lucide-react";

interface VideoPlayerProps {
  youtubeUrl: string;
  title: string;
}

export default function VideoPlayer({ youtubeUrl, title }: VideoPlayerProps) {
  const [loaded, setLoaded] = useState(false);
  const videoId = extractYouTubeId(youtubeUrl);

  const handleLoad = useCallback(() => {
    setLoaded(true);
  }, []);

  if (!videoId) {
    return (
      <div className="aspect-video bg-[var(--color-muted)] rounded-lg flex items-center justify-center">
        <p className="text-[var(--color-muted-foreground)]">Invalid video URL</p>
      </div>
    );
  }

  // Lazy load: show thumbnail first, load iframe on click
  if (!loaded) {
    return (
      <button
        onClick={handleLoad}
        className="relative aspect-video w-full bg-black rounded-lg overflow-hidden group cursor-pointer"
        aria-label={`Play ${title}`}
        id="video-player-thumbnail"
      >
        <img
          src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
          alt={title}
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 bg-[var(--color-primary)] rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
            <Play size={28} className="text-white ml-1" />
          </div>
        </div>
      </button>
    );
  }

  return (
    <div className="aspect-video w-full rounded-lg overflow-hidden bg-black" id="video-player">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
        title={title}
        className="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
