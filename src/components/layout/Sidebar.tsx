'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  PiggyBank,
  Receipt,
  ClipboardCheck,
  BookOpen,
  BarChart2,
  Settings,
  ChevronLeft,
  LogOut,
  User,
  Menu,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { signOut } from 'next-auth/react';
import type { Role } from '@prisma/client';

const allMenuItems = [
  { name: '대시보드', href: '/', icon: Home, roles: ['ADMIN', 'ACCOUNTANT', 'LEADER', 'MEMBER', 'VIEWER'] },
  { name: '예산 관리', href: '/budget', icon: PiggyBank, roles: ['ADMIN', 'ACCOUNTANT', 'LEADER'] },
  { name: '지출 관리', href: '/expenses', icon: Receipt, roles: ['ADMIN', 'ACCOUNTANT', 'LEADER', 'MEMBER'] },
  { name: '승인 대기', href: '/approvals', icon: ClipboardCheck, roles: ['ADMIN', 'ACCOUNTANT', 'LEADER'], showBadge: true },
  { name: '출납 장부', href: '/transactions', icon: BookOpen, roles: ['ADMIN', 'ACCOUNTANT', 'LEADER', 'MEMBER', 'VIEWER'] },
  { name: '보고서', href: '/reports', icon: BarChart2, roles: ['ADMIN', 'ACCOUNTANT', 'LEADER', 'MEMBER', 'VIEWER'] },
  { name: '설정', href: '/settings', icon: Settings, roles: ['ADMIN'] },
];

interface UserSession {
  id: string;
  name: string;
  email: string;
  role: Role;
  image?: string | null;
}

interface SidebarProps {
  className?: string;
  user?: UserSession | null;
  isMobile?: boolean;
  onClose?: () => void;
}

export function Sidebar({ className, user, isMobile = false, onClose }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Fetch pending approval count
  useEffect(() => {
    if (user?.role && ['ADMIN', 'ACCOUNTANT', 'LEADER'].includes(user.role)) {
      const fetchPendingCount = async () => {
        try {
          const response = await fetch('/api/expenses/pending-approvals');
          if (response.ok) {
            const data = await response.json();
            setPendingCount(data.data?.length || 0);
          }
        } catch (error) {
          console.error('Failed to fetch pending approvals:', error);
        }
      };

      fetchPendingCount();
      // Refresh count every 30 seconds
      const interval = setInterval(fetchPendingCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user?.role]);

  // Filter menu items based on user role
  const menuItems = user ? allMenuItems.filter(item =>
    item.roles.includes(user.role)
  ) : allMenuItems;

  // Handle logout
  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  // Get user initials for avatar
  const getUserInitials = (name?: string) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Get role display name
  const getRoleDisplay = (role?: Role) => {
    const roleNames = {
      ADMIN: '관리자',
      ACCOUNTANT: '회계',
      LEADER: '리더',
      MEMBER: '멤버',
      VIEWER: '조회',
    };
    return role ? roleNames[role] : '';
  };

  const sidebarContent = (
    <>
      {/* Logo Section */}
      <div className="flex h-16 items-center border-b border-border px-5">
        <div
          className={cn(
            'flex items-center gap-3 overflow-hidden transition-all',
            collapsed && 'gap-0',
          )}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 font-mono text-sm font-bold text-white shadow-lg shadow-violet-500/20">
            B
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-serif text-base font-semibold tracking-tight text-sidebar-foreground">
                Budget Manager
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-sidebar-foreground/50">
                v1.0
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-3">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          const Icon = item.icon;
          const hasBadge = item.showBadge && pendingCount > 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => {
                if (isMobile && onClose) {
                  onClose();
                }
              }}
            >
              <div
                className={cn(
                  'group/item relative flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium transition-all',
                  'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  isActive &&
                    'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm',
                  collapsed && 'justify-center px-0',
                )}
              >
                {/* Active indicator */}
                {isActive && !collapsed && (
                  <div className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-sidebar-primary-foreground" />
                )}

                <Icon
                  className={cn(
                    'h-5 w-5 shrink-0 transition-transform',
                    'group-hover/item:scale-110',
                    isActive && 'drop-shadow-sm',
                  )}
                />

                {!collapsed && (
                  <span className="flex-1 text-sm tracking-wide">{item.name}</span>
                )}

                {/* Badge for pending approvals */}
                {!collapsed && hasBadge && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white shadow-lg animate-pulse">
                    {pendingCount}
                  </span>
                )}

                {/* Tooltip for collapsed state */}
                {collapsed && (
                  <div className="pointer-events-none absolute left-full ml-3 hidden whitespace-nowrap rounded-lg bg-sidebar-primary px-3 py-2 text-xs font-medium text-sidebar-primary-foreground shadow-lg opacity-0 transition-opacity group-hover/item:opacity-100 lg:block">
                    {item.name}
                    {hasBadge && ` (${pendingCount})`}
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-sidebar-primary" />
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="border-t border-border p-3">
        <div
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-3 transition-all hover:bg-sidebar-accent',
            collapsed && 'justify-center px-0',
          )}
        >
          <Avatar className="h-8 w-8 shrink-0 ring-2 ring-sidebar-border">
            <AvatarImage src={user?.image || undefined} alt={user?.name || 'User'} />
            <AvatarFallback className="bg-gradient-to-br from-violet-600 to-indigo-600 text-xs font-bold text-white">
              {getUserInitials(user?.name)}
            </AvatarFallback>
          </Avatar>

          {!collapsed && (
            <div className="flex flex-1 flex-col">
              <span className="text-sm font-medium text-sidebar-foreground">
                {user?.name || '사용자'}
              </span>
              <span className="text-xs text-sidebar-foreground/60">
                {getRoleDisplay(user?.role)}
              </span>
            </div>
          )}
        </div>

        {!collapsed && (
          <div className="mt-2 flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 gap-2 text-xs"
              onClick={() => router.push('/profile')}
            >
              <User className="h-3.5 w-3.5" />
              프로필
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 gap-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={handleLogout}
            >
              <LogOut className="h-3.5 w-3.5" />
              로그아웃
            </Button>
          </div>
        )}
      </div>

      {/* Collapse Toggle (Desktop only) */}
      {!isMobile && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'absolute -right-3 top-20 z-10 h-6 w-6 rounded-full border border-border bg-sidebar shadow-md transition-transform hover:scale-110',
            collapsed && 'rotate-180',
          )}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      )}
    </>
  );

  // Mobile sidebar with sheet
  if (isMobile) {
    return (
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="fixed left-4 top-4 z-50 md:hidden"
          >
            <Menu className="h-6 w-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[260px] p-0">
          <div className="flex h-full flex-col">
            {sidebarContent}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // Desktop sidebar
  return (
    <aside
      className={cn(
        'group relative flex flex-col border-r border-border bg-sidebar transition-all duration-300',
        collapsed ? 'w-[72px]' : 'w-[260px]',
        className,
      )}
    >
      {sidebarContent}
    </aside>
  );
}
