"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";

export type CameraProps = {
  photo?: HTMLCanvasElement;
  capture?: "idle" | "loading" | "ready" | number;
  onReady: () => void;
  onFinish?: () => void;
};

const Scene = dynamic(() => import("./CameraScene"), { ssr: false });

class SceneBoundary extends Component<{
  children: ReactNode;
  failed: () => void;
}> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch() {
    this.props.failed();
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}

export default function InstantCamera({
  photo,
  capture,
  onFinish,
}: Pick<CameraProps, "photo" | "capture" | "onFinish">) {
  const [state, setState] = useState<"loading" | "ready" | "fallback">(
    "loading",
  );
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const fallback = () => setState("fallback");
    // Canvas context events do not bubble. Capture both startup and runtime failures.
    element.addEventListener("webglcontextcreationerror", fallback, true);
    element.addEventListener("webglcontextlost", fallback, true);
    return () => {
      element.removeEventListener("webglcontextcreationerror", fallback, true);
      element.removeEventListener("webglcontextlost", fallback, true);
    };
  }, []);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (preference.matches && photo) setState("fallback");
    };
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, [photo]);

  useEffect(() => {
    if (state === "fallback") onFinish?.();
    if (state !== "loading" || !photo) return;
    const timer = window.setTimeout(() => setState("fallback"), 7000);
    return () => clearTimeout(timer);
  }, [photo, state, onFinish]);

  if (state === "fallback") return null;
  return (
    <div
      ref={stage}
      className="camera-stage"
      data-ready={state === "ready"}
      aria-hidden="true"
    >
      <SceneBoundary failed={() => setState("fallback")}>
        <Scene
          photo={photo}
          capture={capture}
          onReady={() => setState("ready")}
          onFinish={onFinish}
        />
      </SceneBoundary>
    </div>
  );
}
