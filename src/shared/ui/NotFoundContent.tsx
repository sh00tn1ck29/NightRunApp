import { Link } from 'react-router';

export function NotFoundContent() {
  return (
    <main className="not-found">
      <h1>404 — Page not found</h1>
      <p>The road you are looking for is not in this archive.</p>
      <Link to="/">Return home</Link>
    </main>
  );
}
