"use client";

import { useEffect, useRef } from "react";

type SpotifyEmbedController = {
  play: () => void;
  pause: () => void;
};

type SpotifyIframeApi = {
  createController: (
    element: HTMLElement,
    options: { uri: string; width?: string; height?: string },
    callback: (controller: SpotifyEmbedController) => void
  ) => void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIframeApi) => void;
    /**
     * Spotify only calls onSpotifyIframeApiReady once per page load, so the API
     * object is cached here for templates mounted later via client navigation.
     */
    __damSaySpotifyApi?: SpotifyIframeApi;
  }
}

const SCRIPT_ID = "spotify-iframe-api";

/**
 * Mounts a Spotify embed into the returned container ref and exposes play(),
 * which must be called from a click handler for browsers to allow audio.
 */
export function useSpotifyController(trackId: string | null, height = "152") {
  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SpotifyEmbedController | null>(null);

  useEffect(() => {
    if (!trackId || !containerRef.current) return;
    const container = containerRef.current;
    let cancelled = false;

    function mount(api: SpotifyIframeApi) {
      window.__damSaySpotifyApi = api;
      if (cancelled) return;
      // Spotify replaces the element it is given with its iframe, so hand it a
      // throwaway child and keep the ref'd wrapper stable.
      const target = document.createElement("div");
      container.appendChild(target);
      api.createController(
        target,
        { uri: `spotify:track:${trackId}`, width: "100%", height },
        (controller) => {
          if (!cancelled) controllerRef.current = controller;
        }
      );
    }

    if (window.__damSaySpotifyApi) {
      mount(window.__damSaySpotifyApi);
    } else {
      window.onSpotifyIframeApiReady = mount;
      if (!document.getElementById(SCRIPT_ID)) {
        const script = document.createElement("script");
        script.id = SCRIPT_ID;
        script.src = "https://open.spotify.com/embed/iframe-api/v1";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      controllerRef.current = null;
      container.replaceChildren();
    };
  }, [trackId, height]);

  function play() {
    controllerRef.current?.play();
  }

  return { containerRef, play };
}
