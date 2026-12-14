import { useCallback, useEffect, useRef, useState } from 'react';

const ScrollFadeOverflow = ({
  as: Outer = 'div',
  className = '',
  scrollClassName = '',
  edgeColor,
  children,
  ...rest
}) => {
  const scrollRef = useRef(null);
  const [edgeState, setEdgeState] = useState({ start: false, end: false });

  const syncEdges = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 1) {
      setEdgeState({ start: false, end: false });
      return;
    }

    const epsilon = 2;
    setEdgeState({
      start: el.scrollLeft > epsilon,
      end: el.scrollLeft < maxScroll - epsilon,
    });
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;

    syncEdges();

    el.addEventListener('scroll', syncEdges, { passive: true });
    const resizeObserver = new ResizeObserver(syncEdges);
    resizeObserver.observe(el);
    if (el.firstElementChild) resizeObserver.observe(el.firstElementChild);
    window.addEventListener('resize', syncEdges);

    return () => {
      el.removeEventListener('scroll', syncEdges);
      resizeObserver.disconnect();
      window.removeEventListener('resize', syncEdges);
    };
  }, [syncEdges, children]);

  const edgeClasses = [
    edgeState.start ? 'scroll-fade-overflow--fade-start' : '',
    edgeState.end ? 'scroll-fade-overflow--fade-end' : '',
  ].filter(Boolean).join(' ');

  const style = edgeColor ? { '--scroll-fade-edge-color': edgeColor } : undefined;

  return (
    <Outer
      className={`scroll-fade-overflow ${edgeClasses} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <div
        ref={scrollRef}
        className={`scroll-fade-overflow__scroll ${scrollClassName}`.trim()}
      >
        {children}
      </div>
    </Outer>
  );
};

export default ScrollFadeOverflow;