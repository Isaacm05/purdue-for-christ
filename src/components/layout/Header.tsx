import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string; description?: string }[];
}

const navigation: NavItem[] = [
  {
    label: 'Ministries',
    href: '/ministries',
    children: [
      { label: 'Find a Ministry', href: '/ministries', description: 'Browse campus ministries' },
      { label: 'Find a Church', href: '/ministries?view=churches', description: 'Local churches in Lafayette' },
      { label: 'Add Your Ministry', href: '/submit-ministry', description: 'Join the network' },
    ],
  },
  {
    label: 'Events',
    href: '/events',
  },
  {
    label: 'Resources',
    href: '/resources',
  },
  {
    label: 'About',
    href: '/about',
    children: [
      { label: 'Our Identity', href: '/about#identity', description: 'Who we are and what we do' },
      { label: 'Statement of Faith', href: '/about/statement-of-faith', description: 'What we believe' },
    ],
  },
  {
    label: 'For Parents',
    href: '/parents',
  },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const location = useLocation();

  const isActive = (href: string) => location.pathname === href || location.pathname === href.split('?')[0];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <span className="font-heading font-bold text-lg md:text-xl tracking-tight text-gray-900">
              PURDUE FOR CHRIST
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navigation.map((item) => (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => item.children && setOpenDropdown(item.label)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                {/* Main nav item - always a clickable link */}
                <Link
                  to={item.href}
                  className={`flex items-center gap-1 px-4 py-2 font-heading text-sm font-medium uppercase tracking-wide transition-colors ${
                    isActive(item.href)
                      ? 'text-gold'
                      : 'text-gray-700 hover:text-gold'
                  }`}
                >
                  {item.label}
                  {item.children && (
                    <ChevronDown className={`w-4 h-4 transition-transform ${openDropdown === item.label ? 'rotate-180' : ''}`} />
                  )}
                </Link>

                {/* Dropdown - with padding bridge to prevent hover gap */}
                {item.children && openDropdown === item.label && (
                  <div className="absolute top-full left-0 pt-2">
                    <div className="w-64 bg-white rounded-lg shadow-xl border border-gray-100 py-2">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          to={child.href}
                          className="block px-4 py-3 hover:bg-gold/10 transition-colors"
                        >
                          <span className="block font-heading font-medium text-gray-900 text-sm">
                            {child.label}
                          </span>
                          {child.description && (
                            <span className="block text-xs text-gray-500 mt-0.5">
                              {child.description}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* CTA Button */}
            <Link
              to="/join"
              className="ml-4 px-6 py-2.5 bg-gold text-black font-heading font-bold text-sm uppercase tracking-wide blob-button"
            >
              Join P4C
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-gray-700"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100">
          <div className="px-4 py-4 space-y-1">
            {navigation.map((item) => (
              <div key={item.label}>
                <Link
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-3 font-heading font-medium text-gray-900 hover:bg-gold/10 rounded-lg"
                >
                  {item.label}
                </Link>
                {item.children && (
                  <div className="pl-6 space-y-1">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        to={child.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block px-4 py-2 text-gray-600 hover:text-gold text-sm"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="pt-4 px-4">
              <Link
                to="/join"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center px-6 py-3 bg-gold text-black font-heading font-bold uppercase tracking-wide blob-button"
              >
                Join P4C
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
