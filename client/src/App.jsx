import { useEffect, useState } from 'react';

export default function App() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => setHealth({ ok: false, missingKeys: ['server not reachable'] }));
  }, []);

  return (
    <main style={{ fontFamily: 'system-ui', maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
      <h1>Property Search</h1>
      {!health && <p>Checking server…</p>}
      {health?.ok && <p>Server ready.</p>}
      {health && !health.ok && <p>Setup needed: {health.missingKeys.join(', ')}</p>}
    </main>
  );
}
