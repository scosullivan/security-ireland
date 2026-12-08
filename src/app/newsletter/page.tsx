'use client';

import { useEffect, useRef } from 'react';

const BEEHIIV_FORM_ID = 'd96543da-522f-4ae5-a8b6-e81eb73412b5';

// Props are accepted for backward compatibility with call sites that still
// pass a custom headline/subtitle (e.g. the publication pages). The Beehiiv
// form carries its own heading and copy, so these are intentionally ignored.
type NewsletterProps = {
  headline?: string;
  subtitle?: string;
};

export default function Newsletter(_props: NewsletterProps = {}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    // Guard against double-injection (React StrictMode / re-mounts).
    if (container.querySelector('script[data-beehiiv-form]')) return;

    const script = document.createElement('script');
    script.src = 'https://subscribe-forms.beehiiv.com/v3/loader.js';
    script.async = true;
    script.setAttribute('data-beehiiv-form', BEEHIIV_FORM_ID);
    container.appendChild(script);
  }, []);

  return (
    <section
      id="subscribe"
      className="py-12 px-6 sm:px-8"
      style={{ backgroundColor: 'var(--color-parchment)' }}
    >
      <div className="max-w-2xl mx-auto">
        {/* Beehiiv subscribe form — injected client-side by loader.js.
            The form carries its own heading and description. */}
        <div ref={containerRef} />
      </div>
    </section>
  );
}
