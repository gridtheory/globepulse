/*
 * React example: live visitor globe with a data fetch + graceful fallback.
 *
 *   npm install globepulse
 *
 * Replace `/api/visitors` with your endpoint (see examples/backend/globe-endpoint.md).
 * It should return: [{ lat, lng, recent }, ...]
 */

import { useEffect, useState } from 'react';
import { VisitorGlobe } from 'globepulse/react';
import { demoVisitors, type GlobeVisitor } from 'globepulse';

export default function App() {
  const [visitors, setVisitors] = useState<GlobeVisitor[]>(demoVisitors());

  useEffect(() => {
    let alive = true;
    fetch('/api/visitors')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: GlobeVisitor[]) => {
        if (alive && Array.isArray(data) && data.length) setVisitors(data);
      })
      .catch(() => {
        /* keep the demo data if the endpoint is not wired yet */
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section style={{ background: '#05060a', color: '#e8ecf5', textAlign: 'center', padding: '48px 0' }}>
      <p style={{ textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: 12, color: '#54ce8d' }}>
        Visitors worldwide
      </p>
      <VisitorGlobe
        visitors={visitors}
        height={600}
        // Recolor to your brand in one line:
        // theme={{ visitorRecent: [255, 90, 0], glow: [255, 90, 0] }}
      />
    </section>
  );
}
