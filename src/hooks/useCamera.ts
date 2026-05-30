"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export interface CameraState {
  isActive: boolean;
  error: string | null;
  hasPermission: boolean | null;
}

export function useCamera(videoRef: React.RefObject<HTMLVideoElement | null>) {
  const [state, setState] = useState<CameraState>({
    isActive: false,
    error: null,
    hasPermission: null,
  });
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280, max: 1920 },
          height: { ideal: 720, max: 1080 },
          facingMode: "user",
          frameRate: { ideal: 30, max: 60 },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setState({ isActive: true, error: null, hasPermission: true });
        };
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Camera access denied");
      const isPermission = error.name === "NotAllowedError";
      setState({
        isActive: false,
        error: isPermission
          ? "Camera permission denied. Please allow camera access to use sign detection."
          : `Camera error: ${error.message}`,
        hasPermission: isPermission ? false : null,
      });
    }
  }, [videoRef]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState((s) => ({ ...s, isActive: false }));
  }, [videoRef]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return { ...state, startCamera, stopCamera };
}
