import { createContext, useContext, useMemo, useRef } from 'react';
import { Gesture, type NativeGesture } from 'react-native-gesture-handler';

/** The page's own scrolling, so a sideways drag can hold it still. Provided by Screen. */
export const PageScroll = createContext<NativeGesture | null>(null);

type Point = { x: number; y: number };
type Handlers = {
  onStart?: (from: Point) => void; onMove: (to: Point) => void;
  /** ok is false when the system took the touch away, for example for a call. */
  onEnd?: (ok: boolean) => void;
  onTap?: (at: Point) => void;
  /** The finger is down (before any drag is recognised), and later up or taken away. */
  onDown?: (at: Point) => void; onUp?: () => void;
};

/**
 * A sideways drag inside a scrolling page. Up and down still scrolls the page;
 * once the finger has moved sideways, the page stays still until it lifts.
 * Points are measured from the top left of the view.
 */
export function useSideDrag(handlers: Handlers) {
  const page = useContext(PageScroll), live = useRef(handlers); live.current = handlers;
  // A ref, because the worklets compiler copies plain variables into each callback.
  const g = useRef({ x: 0, y: 0, dragging: false }), taps = !!handlers.onTap;
  return useMemo(() => {
    const pan = Gesture.Pan().runOnJS(true).maxPointers(1).activeOffsetX([-6, 6]).failOffsetY([-10, 10])
      // Where the finger landed, not where the drag was recognised a few points later.
      .onBegin(e => { g.current = { x: e.x, y: e.y, dragging: false }; live.current.onDown?.(g.current); })
      .onStart(e => { g.current.dragging = true; live.current.onStart?.(g.current); live.current.onMove(e); })
      .onUpdate(e => live.current.onMove(e))
      .onFinalize((_, ok) => { if (g.current.dragging) live.current.onEnd?.(ok); g.current.dragging = false; live.current.onUp?.(); });
    if (page) pan.blocksExternalGesture(page);
    if (!taps) return pan;
    return Gesture.Exclusive(pan, Gesture.Tap().runOnJS(true).maxDuration(600).onEnd((e, ok) => { if (ok) live.current.onTap?.(e); }));
  }, [page, taps]);
}
