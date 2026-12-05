import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="center">
      <h1>Page not found</h1>
      <p><Link href="/shop">Back to the shop</Link></p>
    </div>
  );
}
