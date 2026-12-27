import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const NOTCH_ORIGIN = 'https://notch.tools';
// "Public address" in Notch: Settings > Studio > Authenticity check.
const STUDIO_SLUG = 'mreneedesigns';

// Notch adds these to this page's address when an NFC tag is tapped. The
// embedded check needs them unchanged to confirm the tap.
const TAP_PARAMS = ['notch_tag', 'notch_e', 'notch_c'];

const buildEmbedUrl = (search) => {
  const url = new URL(`/embed/verify/${STUDIO_SLUG}`, NOTCH_ORIGIN);
  const params = new URLSearchParams(search);
  TAP_PARAMS.forEach((name) => {
    if (params.has(name)) url.searchParams.set(name, params.get(name));
  });
  return url.toString();
};

/**
 * Notch's authenticity check: type the SKU from a label, or tap a piece's NFC
 * tag. Not linked from the navigation menu yet.
 */
const Authenticity = () => {
  const { t } = useTranslation();
  const { search } = useLocation();
  // Someone who arrives from a tag already has the answer below; the
  // instructions are for typing a SKU.
  const tapped = new URLSearchParams(search).has('notch_tag');
  const frameRef = useRef(null);
  const [height, setHeight] = useState(320);

  // The embedded page reports its height, so the frame grows with the photos.
  useEffect(() => {
    const handleMessage = (event) => {
      if (event.origin !== NOTCH_ORIGIN || event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type !== 'notch-verify-height' || !Number.isFinite(event.data.height)) return;
      setHeight(Math.max(120, Math.min(4000, Math.ceil(event.data.height))));
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '30px 15px' }}>
      <div style={{
        backgroundColor: 'var(--textbox-bg)',
        padding: '20px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.15)',
        borderRadius: '16px',
        color: 'var(--textbox-text)'
      }}>
        <h1 className="text-2xl md:text-4xl font-bold">{t('authenticity.title')}</h1>
        {tapped ? (
          <div style={{ height: '16px' }} />
        ) : (
          <p className="text-base md:text-lg" style={{ margin: '16px 0', whiteSpace: 'pre-line' }}>{t('authenticity.description')}</p>
        )}
        <iframe
          ref={frameRef}
          src={buildEmbedUrl(search)}
          title={t('authenticity.title')}
          referrerPolicy="origin"
          style={{ width: '100%', height: `${height}px`, border: 'none', borderRadius: '8px', display: 'block', backgroundColor: 'white' }}
        />
      </div>
    </div>
  );
};

export default Authenticity;
