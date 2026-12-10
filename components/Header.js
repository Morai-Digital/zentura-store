'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from './Cart';

export default function Header() {
  const { count, setOpen } = useCart();
  const path = usePathname();
  const link = (href, label, on) => <Link href={href} className={on ? 'on' : ''}>{label}</Link>;
  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="Zentura home">
        <img className="brand-mark" src="/img/mark-black.png" alt="" />
        <img className="brand-word" src="/img/wordmark-black.png" alt="Zentura" />
      </Link>
      <nav>
        {link('/', 'Home', path === '/')}
        {link('/shop', 'Shop', path.startsWith('/shop') || path.startsWith('/product'))}
        <a href="#contact">Contact</a>
      </nav>
      <button className="bag-btn" onClick={() => setOpen(true)}>Bag ({count})</button>
    </header>
  );
}
