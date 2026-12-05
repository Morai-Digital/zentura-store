'use client';
import Link from 'next/link';
import { useCart } from './Cart';

export default function Header() {
  const { count, setOpen } = useCart();
  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="Zentura home">
        <img className="brand-mark" src="/img/mark-white.png" alt="" />
        <img className="brand-word" src="/img/wordmark-white.png" alt="Zentura" />
      </Link>
      <nav>
        <Link href="/">[ Home ]</Link>
        <Link href="/shop">[ Shop ]</Link>
        <a href="#contact">[ Contact ]</a>
      </nav>
      <button className="bag-btn" onClick={() => setOpen(true)}>Bag ({count})</button>
    </header>
  );
}
