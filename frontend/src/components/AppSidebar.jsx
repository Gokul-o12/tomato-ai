// import * as React from "react"
// import {
//   Sprout,
//   LayoutDashboard,
//   ScanLine,
//   Leaf,
//   History,
//   LogOut,
//   ChevronsUpDown,
//   MoreHorizontal,
// } from "lucide-react"

// import {
//   Sidebar,
//   SidebarContent,
//   SidebarFooter,
//   SidebarHeader,
//   SidebarMenu,
//   SidebarMenuButton,
//   SidebarMenuItem,
//   SidebarGroup,
//   SidebarGroupLabel,
//   SidebarGroupContent,
//   SidebarRail,
// } from "@/components/ui/sidebar"

// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu"

// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
// import { Link, useLocation } from "react-router-dom"

// export function AppSidebar({ onLogout }) {
//   const location = useLocation()
//   const isActive = (path) => location.pathname === path

//   const user = localStorage.getItem("user") || "Guest"

//   return (
//     <Sidebar collapsible="icon">
//       <SidebarHeader>
//         <SidebarMenu>
//           <SidebarMenuItem>
//             <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
//               <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
//                 <Sprout className="size-4" />
//               </div>
//               <div className="grid flex-1 text-left text-sm leading-tight">
//                 <span className="truncate font-semibold">CropGuard AI</span>
//                 <span className="truncate text-xs">Enterprise</span>
//               </div>
//               <ChevronsUpDown className="ml-auto" />
//             </SidebarMenuButton>
//           </SidebarMenuItem>
//         </SidebarMenu>
//       </SidebarHeader>

//       <SidebarContent>
//         {/* GROUP 1: PLATFORM */}
//         <SidebarGroup>
//           <SidebarGroupLabel>Platform</SidebarGroupLabel>
//           <SidebarGroupContent>
//             <SidebarMenu>
              
//               <SidebarMenuItem>
//                 <SidebarMenuButton asChild isActive={isActive("/")}>
//                   <Link to="/">
//                     <LayoutDashboard />
//                     <span>Dashboard</span>
//                   </Link>
//                 </SidebarMenuButton>
//               </SidebarMenuItem>

//               <SidebarMenuItem>
//                 <SidebarMenuButton asChild isActive={isActive("/history")}>
//                   <Link to="/history">
//                     <History />
//                     <span>History Data</span>
//                   </Link>
//                 </SidebarMenuButton>
//               </SidebarMenuItem>

//             </SidebarMenu>
//           </SidebarGroupContent>
//         </SidebarGroup>

//         {/* GROUP 2: TOOLS */}
//         <SidebarGroup>
//           <SidebarGroupLabel>AI Models</SidebarGroupLabel>
//           <SidebarGroupContent>
//             <SidebarMenu>
              
//               <SidebarMenuItem>
//                 <SidebarMenuButton asChild isActive={isActive("/detector")}>
//                   <Link to="/detector">
//                     <ScanLine />
//                     <span>Fruit Inspector</span>
//                   </Link>
//                 </SidebarMenuButton>
//               </SidebarMenuItem>

//               <SidebarMenuItem>
//                 <SidebarMenuButton asChild isActive={isActive("/leaf-detector")}>
//                   <Link to="/leaf-detector">
//                     <Leaf />
//                     <span>Leaf Doctor</span>
//                   </Link>
//                 </SidebarMenuButton>
//               </SidebarMenuItem>

//             </SidebarMenu>
//           </SidebarGroupContent>
//         </SidebarGroup>
//       </SidebarContent>

//       <SidebarFooter>
//         <SidebarMenu>
//           <SidebarMenuItem>
//             <DropdownMenu>
//               <DropdownMenuTrigger asChild>
//                 <SidebarMenuButton
//                   size="lg"
//                   className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
//                 >
//                   <Avatar className="h-8 w-8 rounded-lg">
//                     <AvatarFallback className="rounded-lg">{user.charAt(0).toUpperCase()}</AvatarFallback>
//                   </Avatar>
//                   <div className="grid flex-1 text-left text-sm leading-tight">
//                     <span className="truncate font-semibold">{user}</span>
//                     <span className="truncate text-xs">View Profile</span>
//                   </div>
//                   <MoreHorizontal className="ml-auto size-4" />
//                 </SidebarMenuButton>
//               </DropdownMenuTrigger>
//               <DropdownMenuContent
//                 className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
//                 side="bottom"
//                 align="end"
//                 sideOffset={4}
//               >
//                 <DropdownMenuItem onClick={onLogout} className="text-red-500 cursor-pointer">
//                   <LogOut className="mr-2 size-4" />
//                   Log out
//                 </DropdownMenuItem>
//               </DropdownMenuContent>
//             </DropdownMenu>
//           </SidebarMenuItem>
//         </SidebarMenu>
//       </SidebarFooter>
//       <SidebarRail />
//     </Sidebar>
//   )
// }







import * as React from "react"
import {
  Sprout,
  LayoutDashboard,
  ScanLine,
  Leaf,
  History,
  LogOut,
  ChevronsUpDown,
  MoreHorizontal,
  Image,
  ScanEye
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarRail,
} from "@/components/ui/sidebar"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Link, useLocation } from "react-router-dom"

export function AppSidebar({ onLogout }) {
  const location = useLocation()
  const isActive = (path) => location.pathname === path
  const user = localStorage.getItem("user") || "Guest"

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Sprout className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Labagro</span>
                <span className="truncate text-xs">Enterprise</span>
              </div>
              <ChevronsUpDown className="ml-auto" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {/* GROUP 1: PLATFORM */}
        <SidebarGroup>
          <SidebarGroupLabel>Platform</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/")}>
                  <Link to="/">
                    <LayoutDashboard />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/history")}>
                  <Link to="/history">
                    <History />
                    <span>History Data</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* GROUP 2: AI MODELS (MOVED UP) */}
        <SidebarGroup>
          <SidebarGroupLabel>AI Models</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/detector")}>
                  <Link to="/detector">
                    <ScanLine />
                    <span>Fruit Inspector</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/leaf-detector")}>
                  <Link to="/leaf-detector">
                    <Leaf />
                    <span>Leaf Doctor</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* GROUP 3: DATASET MANAGEMENT (MOVED DOWN) */}
        <SidebarGroup>
          <SidebarGroupLabel>Dataset Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/dataset/original")}>
                  <Link to="/dataset/original">
                    <Image />
                    <span>Original Images</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isActive("/dataset/detected")}>
                  <Link to="/dataset/detected">
                    <ScanEye />
                    <span>Detection Images</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarFallback className="rounded-lg">{user.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">{user}</span>
                    <span className="truncate text-xs">View Profile</span>
                  </div>
                  <MoreHorizontal className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg" side="bottom" align="end" sideOffset={4}>
                <DropdownMenuItem onClick={onLogout} className="text-red-500 cursor-pointer">
                  <LogOut className="mr-2 size-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}