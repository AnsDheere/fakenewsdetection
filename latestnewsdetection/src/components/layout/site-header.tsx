import Link from 'next/link';
import { NavLink } from '@/components/nav-link';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/detections', label: 'News' },
  { href: '/auth/login', label: 'Login' },
];

export const SiteHeader = () => (
  <header className="bg-green-600 text-white">
    <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
      <Link href="/" className="text-xl font-bold">
        AI-Based Fake News Detector
      </Link>
      <nav className="hidden md:flex items-center gap-6">
        {navItems.map((item) => (
          <NavLink key={item.href} href={item.href}>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-3">
        <Link
          href="/auth/register"
          className="text-sm font-semibold hover:underline"
        >
          Register
        </Link>
        <Link
          href="/detections/new"
          className="hidden md:inline-block bg-white text-green-600 px-4 py-2 rounded-full text-sm font-semibold hover:bg-gray-100 transition"
        >
          New Detection
        </Link>
      </div>
    </div>
  </header>
);
