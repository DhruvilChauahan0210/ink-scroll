/**
 * svg-scroll-draw/annotate/react — hand-drawn annotations as React components.
 *
 *   <Annotate type="circle" show={seen}>forty</Annotate>
 *   <Annotate type="underline" scroll>drawn as it scrolls into view</Annotate>
 *
 * Also a drop-in for react-rough-notation 1.0: `RoughNotation` and
 * `RoughNotationGroup` take its props with its defaults (`type` underline,
 * `strokeWidth` 1, `customElement` 'span', `show` false), and a group plays
 * the members with an `order` first, in that order, then the rest as they
 * mounted, each when the one before has finished.
 *
 * Unlike react-rough-notation, a change to `type`, `multiline`, `rtl` or one
 * of the scroll options builds a new annotation instead of being ignored.
 */
import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from 'react';
import { annotate, type Annotation, type AnnotationConfig, type AnnotationType } from './index';
import { setDelay, shapeKey, syncStyle } from './wrap';

export type { Annotation, AnnotationConfig, AnnotationType, BracketType, AnnotationPadding } from './index';

/**
 * Annotate the element `ref` is put on. Hands back the annotation for
 * `show()` and `hide()` once it is mounted (null before). Built again when
 * an option that shapes it changes; the style options are set on it live.
 */
// The ref is typed RefObject<T | null>: what useRef<T>(null) returns under @types/react 19, and a
// type @types/react 18 accepts too.
export function useAnnotate<T extends HTMLElement = HTMLElement>(config: AnnotationConfig): [RefObject<T | null>, Annotation | null] {
  const ref = useRef<T>(null);
  const [annotation, setAnnotation] = useState<Annotation | null>(null);
  const latest = useRef(config);
  latest.current = config;

  useEffect(() => {
    if (!ref.current) return;
    const a = annotate(ref.current, latest.current);
    setAnnotation(a);
    return () => {
      a.remove();
      setAnnotation(null);
    };
  }, [shapeKey(config)]);

  useEffect(() => {
    if (annotation) syncStyle(annotation, config);
  });

  return [ref, annotation];
}

export interface AnnotateProps extends Omit<AnnotationConfig, 'type'>, Omit<HTMLAttributes<HTMLElement>, 'color'> {
  /** Default `'underline'`. */
  type?: AnnotationType;
  /** Draw it, or take it away. Default false; with `scroll`, true. Inside a group, the group's `show` decides. */
  show?: boolean;
  /** Milliseconds to wait before drawing. Default 0. */
  animationDelay?: number;
  /** The element rendered around the children. Default `'span'`. */
  customElement?: string;
  /** Called with the annotation once it is made. */
  getAnnotationObject?: (annotation: Annotation) => void;
  /** Its turn in a group: members with an order go first, lowest first, then the rest as they mounted. */
  order?: number | string;
  children?: ReactNode;
}

export interface AnnotateGroupProps {
  /** Draw every member, one after another, or take them all away. */
  show?: boolean;
  children?: ReactNode;
}

type Member = { a: Annotation; order?: number; delay: number };
const GroupContext = createContext<((m: Member) => () => void) | null>(null);

/** A hand-drawn annotation on its children. */
export function Annotate({
  type = 'underline',
  show,
  animate = true,
  animationDelay = 0,
  animationDuration = 800,
  brackets,
  color,
  customElement = 'span',
  getAnnotationObject,
  iterations = 2,
  multiline = false,
  order,
  padding = 5,
  strokeWidth = 1,
  rtl,
  scroll,
  start,
  end,
  once,
  seed,
  roughness,
  children,
  ...rest
}: AnnotateProps) {
  const [ref, a] = useAnnotate({
    type, animate, animationDuration, brackets, color, iterations, multiline, padding, strokeWidth, rtl, scroll, start, end, once, seed, roughness,
  });
  const join = useContext(GroupContext);
  const onMade = useRef(getAnnotationObject);
  onMade.current = getAnnotationObject;

  useEffect(() => {
    if (!a) return;
    onMade.current?.(a);
    if (join) return join({ a, order: order == null ? undefined : parseInt(String(order), 10), delay: animationDelay });
  }, [a]);

  useEffect(() => {
    if (!a || join) return;
    setDelay(a, animationDelay);
    if (show ?? scroll) a.show();
    else a.hide();
  }, [a, show, animationDelay]);

  return createElement(customElement, { ref, ...rest }, children);
}

/** Plays the annotations inside it one after another. Renders no element of its own. */
export function AnnotateGroup({ show, children }: AnnotateGroupProps) {
  const members = useRef<Member[]>([]);
  const live = useRef({ show, queued: false });
  live.current.show = show;

  const play = () => {
    const all = members.current;
    let wait = 0;
    for (const m of [
      ...all.filter((m) => m.order != null).sort((p, q) => p.order! - q.order!),
      ...all.filter((m) => m.order == null),
    ]) {
      setDelay(m.a, wait + m.delay);
      wait += m.a.animationDuration || 800;
      if (live.current.show) m.a.show();
      else m.a.hide();
    }
  };

  // A member joins after its element mounts; every member that joins in one go is played once.
  const [join] = useState(() => (m: Member) => {
    members.current.push(m);
    if (!live.current.queued) {
      live.current.queued = true;
      queueMicrotask(() => {
        live.current.queued = false;
        play();
      });
    }
    return () => {
      members.current = members.current.filter((x) => x !== m);
    };
  });

  useEffect(play, [show]);

  return createElement(GroupContext.Provider, { value: join }, children);
}

/** react-rough-notation's names. */
export const RoughNotation = Annotate;
export const RoughNotationGroup = AnnotateGroup;
export type RoughNotationProps = AnnotateProps;
export type RoughNotationGroupProps = AnnotateGroupProps;
