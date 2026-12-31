'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { SideNav, SideNavHeading, SideNavItem } from '@astryxdesign/core/SideNav';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { User } from 'lucide-react';

interface TeacherPortalShellProps {
  user: {
    name: string;
    email: string;
    role: 'teacher' | 'admin';
  };
  children: React.ReactNode;
}

export function TeacherPortalShell({ user, children }: TeacherPortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const isAdmin = user.role === 'admin';

  const teacherItems = [
    { href: '/portal/sessions', label: 'My Sessions', icon: 'calendar' as const },
    { href: '/portal/availability', label: 'My Availability', icon: 'clock' as const },
    { href: '/portal/profile', label: 'My Profile', icon: User },
  ];

  const adminItems = isAdmin
    ? [
        { href: '/portal/admin/sessions', label: 'All Sessions', icon: 'viewColumns' as const },
        { href: '/portal/admin/teachers', label: 'Teachers', icon: 'search' as const },
        { href: '/portal/admin/cms', label: 'Content', icon: 'wrench' as const },
      ]
    : [];

  async function handleLogout() {
    setLoggingOut(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/portal/login');
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <AppShell
      height="fill"
      contentPadding={0}
      sideNav={
        <SideNav
          aria-label="Teacher portal"
          header={
            <SideNavHeading
              heading="VANVITA"
              subheading={isAdmin ? 'Admin Portal' : 'Teacher Portal'}
              headingHref="/"
            />
          }
          footer={
            <VStack gap={3}>
              <HStack gap={2} vAlign="center">
                <Avatar name={user.name} size="sm" />
                <VStack gap={0}>
                  <Text weight="medium">{user.name}</Text>
                  <Text type="supporting" color="secondary">
                    {user.email}
                  </Text>
                </VStack>
              </HStack>
              <Button
                label={loggingOut ? 'Signing out…' : 'Sign out'}
                variant="ghost"
                isLoading={loggingOut}
                onClick={handleLogout}
              />
            </VStack>
          }
        >
          {teacherItems.map((item) => (
            <SideNavItem
              key={item.href}
              label={item.label}
              href={item.href}
              icon={<Icon icon={item.icon} />}
              isSelected={isActive(item.href)}
            />
          ))}
          {adminItems.map((item) => (
            <SideNavItem
              key={item.href}
              label={item.label}
              href={item.href}
              icon={<Icon icon={item.icon} />}
              isSelected={isActive(item.href)}
            />
          ))}
        </SideNav>
      }
    >
      {children}
    </AppShell>
  );
}
