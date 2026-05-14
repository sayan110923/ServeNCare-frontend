import { useRef, useState, useLayoutEffect } from 'react';
import { GoogleLogin } from '@react-oauth/google';

const MIN_W = 240;
const MAX_W = 400;

/**
 * Google Identity Services only accepts a numeric pixel width, not "100%".
 * Sizes the button from the container width (clamped to GSI-supported range).
 */
export default function GoogleLoginButton(props) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(MAX_W);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const px = Math.floor(el.getBoundingClientRect().width);
      setWidth(Math.max(MIN_W, Math.min(MAX_W, px || MAX_W)));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={wrapRef} style={{ width: '100%' }}>
      <GoogleLogin {...props} width={width} />
    </div>
  );
}
