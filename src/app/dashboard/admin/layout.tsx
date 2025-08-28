
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useStore } from '@/lib/store';
import { Cog, History, Users } from 'lucide-react';
import React from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { users, systemSettings } = useStore();
    const currentUser = users.find(u => u.email === 'lucio.cardoso@deuteronomion.com');
    const isSuperAdmin = currentUser?.role === 'Super Admin';

    const getActiveTab = () => {
        if (pathname.includes('/audit')) return 'audit';
        if (pathname.includes('/system-settings')) return 'system-settings';
        return 'users';
    }
    
    const pageConfig = {
      users: {
        icon: <Users className="h-5 w-5" />,
        title: systemSettings.menuNames.users,
      },
      audit: {
        icon: <History className="h-5 w-5" />,
        title: systemSettings.menuNames.auditLog,
      },
      'system-settings': {
        icon: <Cog className="h-5 w-5" />,
        title: systemSettings.menuNames.systemSettings,
      }
    };
    
    const activeTab = getActiveTab();
    const { icon: ActiveIcon, title: activeTitle } = pageConfig[activeTab as keyof typeof pageConfig];

  return (
    <div className="flex flex-1 flex-col gap-4">
       <div className="flex items-center">
        <h1 className="flex items-center gap-2 font-heading text-lg font-semibold md:text-2xl">
          {ActiveIcon}
          {activeTitle}
        </h1>
      </div>
       <Tabs defaultValue={activeTab} value={activeTab}>
        <TabsList className={`grid w-full ${isSuperAdmin ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <TabsTrigger value="users" asChild>
            <Link href="/dashboard/admin/users">{systemSettings.menuNames.users}</Link>
          </TabsTrigger>
          <TabsTrigger value="audit" asChild>
             <Link href="/dashboard/admin/audit">{systemSettings.menuNames.auditLog}</Link>
          </TabsTrigger>
          {isSuperAdmin && (
             <TabsTrigger value="system-settings" asChild>
                <Link href="/dashboard/admin/system-settings">{systemSettings.menuNames.systemSettings}</Link>
             </TabsTrigger>
          )}
        </TabsList>
        {children}
      </Tabs>
    </div>
  );
}
