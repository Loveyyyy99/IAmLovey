"use client";

import { useEffect } from "react";
import { startOcean } from "@/lib/ocean/engine";

/** Starts the ocean (canvases, jellyfish, intro, sound) once the page has hydrated. Renders nothing itself. */
export function Ocean() {
  useEffect(() => {
    startOcean();
  }, []);
  return null;
}
