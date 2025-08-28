import Link from 'next/link';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col gap-4">
       <div className="flex items-center">
        <h1 className="font-heading text-lg font-semibold md:text-2xl">
          Administração
        </h1>
      </div>
       <Tabs defaultValue="users">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="users" asChild>
            <Link href="/dashboard/admin/users">Usuários</Link>
          </TabsTrigger>
          <TabsTrigger value="audit" asChild>
             <Link href="/dashboard/admin/audit">Trilha de Auditoria</Link>
          </TabsTrigger>
        </TabsList>
         <TabsContent value="users">
            {children}
         </TabsContent>
         <TabsContent value="audit">
            {children}
         </TabsContent>
      </Tabs>
    </div>
  );
}
