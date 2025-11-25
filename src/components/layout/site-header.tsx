"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { NavLink } from '@/components/nav-link';
import { useState, useEffect } from 'react';

const navItems = [
  { href: '/detections', label: 'News' },
  { href: '/detections/new', label: 'New Detection' },
];

export const SiteHeader = () => {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUser(data.user);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    router.push('/');
    router.refresh();
  };

  if (loading) {
    return (
      <header className="bg-green-600 text-white">
        <div className="container py-4 flex items-center justify-between">
          <Link href="/detections" className="text-xl font-bold">
            AI-Based Fake News Detector
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-green-600 text-white">
      <div className="container py-4 flex items-center justify-between">
        <Link href="/detections" className="text-xl font-bold">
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
          {user && (
            <span className="text-sm text-green-100">
              {user.firstName} {user.lastName}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="text-sm font-semibold hover:underline"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};
