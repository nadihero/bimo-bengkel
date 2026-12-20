'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const menuItems = [
  {
    label: 'Service',
    href: '/',
    icon: '/menu-img/Service.svg',
  },
  {
    label: 'Penjualan',
    href: '/penjualan',
    icon: '/menu-img/Penjualan.svg',
  },
  {
    label: 'Riwayat',
    href: '/history',
    icon: '/menu-img/Riwayat.svg',
  },
  {
    label: 'Stok',
    href: '/stok',
    icon: '/menu-img/Laporan.svg',
  },

];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 pb-safe z-50 md:px-8">
      <div className="max-w-lg md:max-w-6xl mx-auto flex justify-around items-center">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex flex-col items-center gap-1 p-2 md:flex-1 md:flex-row md:justify-center md:gap-3 md:rounded-xl md:py-3 md:hover:bg-gray-50"
            >
              <img
                src={item.icon}
                alt={item.label}
                className={`w-10 h-10 object-contain transition-opacity md:w-8 md:h-8 ${isActive ? 'opacity-100' : 'opacity-60'
                  }`}
              />
              <span className={`text-xs font-medium md:text-sm ${isActive ? 'text-[#FF6600]' : 'text-gray-500'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
