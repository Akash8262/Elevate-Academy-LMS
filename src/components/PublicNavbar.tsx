import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useLms } from '../context/LmsContext';

export const PublicNavbar: React.FC = () => {
  const { db, currentUser, cart, logout } = useLms();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const navigate = useNavigate();

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const navItems = [
    { to: '/courses', label: 'Courses' },
    { to: '/webinars', label: 'Webinars' },
    { to: '/workshops', label: 'Workshops' },
    { to: '/store', label: 'Store' },
    { to: '/about', label: 'About' },
    { to: '/blog', label: 'Blog' },
    { to: '/contact', label: 'Contact' },
  ];

  const handleRoleWorkspace = () => {
    setAccountMenuOpen(false);
    if (!currentUser) {
      navigate('/login');
      return;
    }
    if (currentUser.role === 'super_admin') navigate('/admin');
    else if (currentUser.role === 'instructor') navigate('/instructor');
    else navigate('/dashboard');
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#E4E0D5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <span
            className="w-8 h-8 rounded-[6px] flex items-center justify-center text-xs font-bold text-white transition-transform duration-150 group-hover:scale-[1.03]"
            style={{ backgroundColor: db.settings.primaryColor }}
          >
            {db.settings.logoText}
          </span>
          <span className="font-bold text-base text-[#214E42] tracking-tight">
            {db.settings.academyName}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `py-1.5 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#214E42] font-semibold border-b-2 border-[#F0785A]'
                    : 'text-[#252720]/80 hover:text-[#214E42] font-medium'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <Link
            to="/store"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#FAF8F3] border border-[#E4E0D5] text-xs font-semibold text-[#252720] hover:border-[#214E42] transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#214E42]" strokeWidth={1.8} />
            <span>Cart ({cartCount})</span>
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[6px] text-xs font-semibold text-white transition-colors"
              style={{ backgroundColor: db.settings.primaryColor }}
            >
              <User className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>
                {currentUser
                  ? currentUser.role === 'super_admin'
                    ? 'Admin Portal'
                    : currentUser.role === 'instructor'
                      ? 'Instructor'
                      : 'Student Account'
                  : 'Account'}
              </span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {accountMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-56 bg-[#FFFFFF] border border-[#E4E0D5] rounded-[8px] py-1.5 z-40">
                {currentUser ? (
                  <>
                    <div className="px-3.5 py-2 border-b border-[#E4E0D5]">
                      <div className="text-xs font-bold text-[#252720]">{currentUser.fullName}</div>
                      <div className="text-[11px] text-[#5E6258] capitalize">
                        {currentUser.role.replace('_', ' ')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRoleWorkspace}
                      className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#252720] hover:bg-[#FAF8F3]"
                    >
                      Open Workspace
                    </button>
                    {currentUser.role === 'super_admin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          navigate('/admin');
                        }}
                        className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#214E42] hover:bg-[#FAF8F3]"
                      >
                        Admin Portal
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#F0785A] hover:bg-[#FAF8F3]"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block px-3.5 py-2 text-xs font-medium text-[#252720] hover:bg-[#FAF8F3]"
                    >
                      Sign in (Student / Faculty / Admin)
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block px-3.5 py-2 text-xs font-semibold text-[#214E42] hover:bg-[#FAF8F3]"
                    >
                      Create Student Account
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 rounded-[6px] border border-[#E4E0D5] text-[#252720]"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-[#FFFFFF] border-t border-[#E4E0D5] px-4 py-3 space-y-2">
          <div className="grid grid-cols-2 gap-1.5">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-[6px] text-sm font-medium text-[#252720] hover:bg-[#FAF8F3]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-[#E4E0D5] flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                handleRoleWorkspace();
              }}
              className="px-3.5 py-1.5 rounded-[6px] text-xs font-semibold text-white"
              style={{ backgroundColor: db.settings.primaryColor }}
            >
              {currentUser ? 'Open Workspace' : 'Account Sign In'}
            </button>
            <Link
              to="/register"
              onClick={() => setMobileOpen(false)}
              className="px-3.5 py-1.5 rounded-[6px] bg-[#F0785A] text-xs font-semibold text-white"
            >
              Start Learning
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
