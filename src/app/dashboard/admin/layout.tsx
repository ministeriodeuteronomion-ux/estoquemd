
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { Cog, History, Users } from 'lucide-react';
import React from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { systemSettings } = useStore();

    const getCurrentPageConfig = () => {
        if (pathname.includes('/audit')) {
            return {
                icon: <History className="h-5 w-5" />,
                title: systemSettings.menuNames.auditLog,
            };
        }
        if (pathname.includes('/system-settings')) {
            return {
                icon: <Cog className="h-5 w-5" />,
                title: systemSettings.menuNames.systemSettings,
            };
        }
        return {
            icon: <Users className="h-5 w-5" />,
            title: systemSettings.menuNames.users,
        };
    }
    
    const { icon: ActiveIcon, title: activeTitle } = getCurrentPageConfig();

  return (
    <div className="flex flex-1 flex-col gap-4">
       <div className="flex items-center">
        <h1 className="flex items-center gap-2 font-heading text-lg font-semibold md:text-2xl">
          {ActiveIcon}
          {activeTitle}
        </h1>
      </div>
      {children}
    </div>
  );
}
