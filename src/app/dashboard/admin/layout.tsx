
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useStore } from '@/lib/store';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const currentUser = useStore(state => state.users.find(u => u.email === 'lucio.cardoso@deuteronomion.com'));
    const isSuperAdmin = currentUser?.role === 'Super Admin';

    const getActiveTab = () => {
        if (pathname.includes('/audit')) return 'audit';
        if (pathname.includes('/system-settings')) return 'system-settings';
        return 'users';
    }

  return (
    <div className="flex flex-1 flex-col gap-4">
       <div className="flex items-center">
        <h1 className="font-heading text-lg font-semibold md:text-2xl">
          Administração
        </h1>
      </div>
       <Tabs defaultValue={getActiveTab()} value={getActiveTab()}>
        <TabsList className={`grid w-full ${isSuperAdmin ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <TabsTrigger value="users" asChild>
            <Link href="/dashboard/admin/users">Usuários</Link>
          </TabsTrigger>
          <TabsTrigger value="audit" asChild>
             <Link href="/dashboard/admin/audit">Trilha de Auditoria</Link>
          </TabsTrigger>
          {isSuperAdmin && (
             <TabsTrigger value="system-settings" asChild>
                <Link href="/dashboard/admin/system-settings">Configurações do Sistema</Link>
             </TabsTrigger>
          )}
        </TabsList>
        {children}
      </Tabs>
    </div>
  );
}
