'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import type { Role } from '@prisma/client';

interface UserSession {
  id: string;
  name: string;
  email: string;
  role: Role;
  image?: string | null;
}

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
}

// Route to title mapping
const routeTitles: Record<string, string> = {
  '/': '대시보드',
  '/dashboard': '대시보드',
  '/budget': '예산 관리',
  '/expenses': '지출 관리',
  '/approvals': '승인 대기',
  '/transactions': '출납 장부',
  '/reports': '보고서',
  '/settings': '설정',
};

export function DashboardLayout({ children, title: propTitle }: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<UserSession | null>(null);
  const pathname = usePathname();

  // Fetch current user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/session');
        if (response.ok) {
          const data = await response.json();
          if (data.user) {
            setUser(data.user);
          }
        }
      } catch (error) {
        console.error('Failed to fetch user session:', error);
      }
    };

    fetchUser();
  }, []);

  // Compute title directly from pathname and propTitle
  const pageTitle = routeTitles[pathname] || propTitle || '대시보드';

  return (
    <div className="relative min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex">
        <Sidebar user={user} />
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-[260px] p-0">
          <Sidebar
            user={user}
            isMobile={true}
            onClose={() => setMobileMenuOpen(false)}
            className="border-0"
          />
        </SheetContent>
      </Sheet>

      {/* Main Content Area */}
      <div className="lg:pl-[260px]">
        <Header title={pageTitle} onMenuClick={() => setMobileMenuOpen(true)} />

        {/* Page Content with Subtle Grid Pattern */}
        <main className="relative">
          {/* Background decoration */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]" />

          {/* Content */}
          <div className="relative p-6">
            <div
              className={cn(
                'mx-auto max-w-[1600px]',
                'animate-in fade-in slide-in-from-bottom-2 duration-500',
              )}
            >
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
