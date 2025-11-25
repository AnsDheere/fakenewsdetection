"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type Props = {
  href: string;
  children: React.ReactNode;
};

export const NavLink = ({ href, children }: Props) => {
  const pathname = usePathname();
  const isActive =
    pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      className={`text-sm font-medium transition-colors ${
        isActive ? 'text-white font-bold' : 'text-white/90 hover:text-white'
      }`}
    >
      {children}
    </Link>
  );
};
