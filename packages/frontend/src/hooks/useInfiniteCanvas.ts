import { useCallback, useEffect, useRef, useState } from "react";

type CanvasState = {
  x: number;
  y: number;
  scale: number;
};

type UseInfiniteCanvasReturn = {
  canvasRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  state: CanvasState;
  handlers: {
    onMouseDown: (e: React.MouseEvent) => void;
    onWheel: (e: React.WheelEvent) => void;
    onTouchStart: (e: React.TouchEvent) => void;
    onTouchMove: (e: React.TouchEvent) => void;
    onTouchEnd: () => void;
  };
  isDragging: boolean;
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  fitContent: () => void;
};

const MIN_SCALE = 0.15;
const MAX_SCALE = 3;
const ZOOM_FACTOR = 1.12;

export function useInfiniteCanvas(): UseInfiniteCanvasReturn {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<CanvasState>({ x: 0, y: 0, scale: 1 });
  const [isDragging, setIsDragging] = useState(false);

  const dragStart = useRef<{
    mx: number;
    my: number;
    sx: number;
    sy: number;
  } | null>(null);
  const touchRef = useRef<{
    dist: number;
    mid: { x: number; y: number };
  } | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

  const zoomToPoint = useCallback(
    (cx: number, cy: number, newScale: number) => {
      setState((prev) => {
        const ns = clampScale(newScale);
        const wx = (cx - prev.x) / prev.scale;
        const wy = (cy - prev.y) / prev.scale;
        return { x: cx - wx * ns, y: cy - wy * ns, scale: ns };
      });
    },
    [],
  );

  const zoomCenter = useCallback(
    (factor: number) => {
      const el = canvasRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      zoomToPoint(cx, cy, stateRef.current.scale * factor);
    },
    [zoomToPoint],
  );

  const zoomIn = useCallback(() => zoomCenter(1.25), [zoomCenter]);
  const zoomOut = useCallback(() => zoomCenter(1 / 1.25), [zoomCenter]);

  const resetView = useCallback(() => {
    setState({ x: 0, y: 0, scale: 1 });
  }, []);

  const fitContent = useCallback(() => {
    const viewport = canvasRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;

    const world = content.querySelector(".lego-world");
    const target = world ?? content;
    const targetRect = target.getBoundingClientRect();
    const contentRect = content.getBoundingClientRect();

    const cw = targetRect.width / stateRef.current.scale;
    const ch = targetRect.height / stateRef.current.scale;
    const offsetX =
      (targetRect.left - contentRect.left) / stateRef.current.scale;
    const offsetY = (targetRect.top - contentRect.top) / stateRef.current.scale;

    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;

    if (cw === 0 || ch === 0) return;

    const padding = 40;
    const scaleX = (vw - padding * 2) / cw;
    const scaleY = (vh - padding * 2) / ch;
    const ns = clampScale(Math.min(scaleX, scaleY, 1.2));

    const nx = (vw - cw * ns) / 2 - offsetX * ns;
    const ny = (vh - ch * ns) / 2 - offsetY * ns;
    setState({ x: nx, y: ny, scale: ns });
  }, []);

  /* --- Mouse drag --- */
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (
      target.closest(
        'button, input, select, textarea, [role="button"], a, .lego-add-dialog, .lego-add-overlay',
      )
    )
      return;

    e.preventDefault();
    setIsDragging(true);
    dragStart.current = {
      mx: e.clientX,
      my: e.clientY,
      sx: stateRef.current.x,
      sy: stateRef.current.y,
    };
  }, []);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const start = dragStart.current;
      if (!start) return;
      const nx = start.sx + (e.clientX - start.mx);
      const ny = start.sy + (e.clientY - start.my);
      setState((prev) => ({ ...prev, x: nx, y: ny }));
    };
    const onMouseUp = () => {
      dragStart.current = null;
      setIsDragging(false);
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  /* --- Wheel zoom --- */
  const onWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? ZOOM_FACTOR : 1 / ZOOM_FACTOR;
      zoomToPoint(cx, cy, stateRef.current.scale * factor);
    },
    [zoomToPoint],
  );

  /* --- Touch --- */
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const target = e.target as HTMLElement;
      if (target.closest('button, input, select, textarea, [role="button"], a'))
        return;
      setIsDragging(true);
      dragStart.current = {
        mx: e.touches[0].clientX,
        my: e.touches[0].clientY,
        sx: stateRef.current.x,
        sy: stateRef.current.y,
      };
    } else if (e.touches.length === 2) {
      dragStart.current = null;
      setIsDragging(false);
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      touchRef.current = {
        dist: Math.hypot(dx, dy),
        mid: {
          x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
          y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
        },
      };
    }
  }, []);

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      const start = dragStart.current;
      if (e.touches.length === 1 && start) {
        const nx = start.sx + (e.touches[0].clientX - start.mx);
        const ny = start.sy + (e.touches[0].clientY - start.my);
        setState((prev) => ({ ...prev, x: nx, y: ny }));
      } else if (e.touches.length === 2 && touchRef.current) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const mid = {
          x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
          y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
        };
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const cx = mid.x - rect.left;
        const cy = mid.y - rect.top;
        const factor = dist / touchRef.current.dist;
        zoomToPoint(cx, cy, stateRef.current.scale * factor);
        touchRef.current = { dist, mid };
      }
    },
    [zoomToPoint],
  );

  const onTouchEnd = useCallback(() => {
    dragStart.current = null;
    touchRef.current = null;
    setIsDragging(false);
  }, []);

  /* prevent native wheel scroll on the canvas */
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const prevent = (e: WheelEvent) => e.preventDefault();
    el.addEventListener("wheel", prevent, { passive: false });
    return () => el.removeEventListener("wheel", prevent);
  }, []);

  /* fit on initial mount */
  useEffect(() => {
    const timer = requestAnimationFrame(() => fitContent());
    return () => cancelAnimationFrame(timer);
  }, [fitContent]);

  return {
    canvasRef,
    contentRef,
    state,
    handlers: { onMouseDown, onWheel, onTouchStart, onTouchMove, onTouchEnd },
    isDragging,
    zoomIn,
    zoomOut,
    resetView,
    fitContent,
  };
}
