'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  Users,
  LayoutDashboard,
  Cog,
  Building,
  UserX,
  ChevronDown,
} from 'lucide-react';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const AppSidebar = () => {
  const pathname = usePathname();
  const userAvatar = PlaceHolderImages.find((p) => p.id === 'user-avatar');
  const [isEmployeeOpen, setIsEmployeeOpen] = useState(
    pathname.startsWith('/employees') ||
      pathname.startsWith('/departments') ||
      pathname.startsWith('/terminated')
  );

  const employeeSubMenuItems = [
    { href: '/employees', label: 'Employee Directory' },
    { href: '/departments', label: 'Departments' },
    { href: '/terminated', label: 'Terminated' },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="flex flex-col items-center text-center gap-2 p-4">
        <Briefcase className="w-10 h-10 text-primary" />
        <h1 className="text-2xl font-bold text-primary tracking-tight font-headline">
          Synergy HR
        </h1>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname === '/dashboard'}
              tooltip={{ children: 'Dashboard', side: 'right' }}
            >
              <Link href="/dashboard">
                <LayoutDashboard />
                <span>Dashboard</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <Collapsible open={isEmployeeOpen} onOpenChange={setIsEmployeeOpen}>
            <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                    <SidebarMenuButton 
                        className="w-full justify-between" 
                        isActive={isEmployeeOpen}
                        tooltip={{ children: 'Employee Management', side: 'right' }}
                        >
                        <div className='flex items-center gap-2'>
                            <Users />
                            <span>Employee Management</span>
                        </div>
                        <ChevronDown className={cn("h-4 w-4 transition-transform", isEmployeeOpen && "rotate-180")} />
                    </SidebarMenuButton>
                </CollapsibleTrigger>
            </SidebarMenuItem>
            <CollapsibleContent>
                <SidebarMenuSub>
                {employeeSubMenuItems.map((item) => (
                    <SidebarMenuSubItem key={item.href}>
                    <SidebarMenuSubButton asChild isActive={pathname.startsWith(item.href)}>
                        <Link href={item.href}>
                        <span>{item.label}</span>
                        </Link>
                    </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                ))}
                </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <Separator className="my-2" />
        <div className="p-2 flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage
                src={userAvatar?.imageUrl}
                alt="User avatar"
                data-ai-hint={userAvatar?.imageHint}
              />
              <AvatarFallback>AD</AvatarFallback>
            </Avatar>
            <div className="flex flex-col overflow-hidden">
              <span className="font-semibold text-sidebar-foreground truncate">
                Admin User
              </span>
              <span className="text-xs text-muted-foreground truncate">
                admin@synergy.co
              </span>
            </div>
          </div>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith('/settings')}
                tooltip={{ children: 'Settings', side: 'right' }}
                variant="outline"
                size="sm"
              >
                <Link href="#">
                  <Cog />
                  <span>Settings</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
