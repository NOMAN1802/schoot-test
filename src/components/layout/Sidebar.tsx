import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  Home,
  BookOpen,
  Award,
  BarChart2,
  Users,
  Settings,
  FileText,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  FileQuestion
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface SidebarProps {
  isOpen: boolean;
}

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  hasChildren?: boolean;
  isOpen?: boolean;
  onClick?: () => void;
}

interface MenuItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  role: string[];
  children?: {
    to: string;
    label: string;
    role: string[];
  }[];
}

const NavItem = ({ to, icon, label, isActive, hasChildren, isOpen, onClick }: NavItemProps) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive: routeActive }) =>
      cn(
        "flex items-center px-3 py-2 mb-1 rounded-md text-sm transition-colors",
        routeActive || isActive
          ? "bg-primary/10 text-primary font-medium"
          : "hover:bg-muted"
      )
    }
  >
    <span className="mr-3">{icon}</span>
    <span className="flex-1">{label}</span>
    {hasChildren && (isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />)}
  </NavLink>
);

export default function Sidebar({ isOpen }: SidebarProps) {
  const location = useLocation();
  const { getItem } = useLocalStorage();
  const [activeItems, setActiveItems] = useState<Record<string, boolean>>({});
  const [userRole, setUserRole] = useState<string>("student");

  useEffect(() => {
    const userString = getItem("user");
    if (userString) {
      const user = JSON.parse(userString);
      setUserRole(user.role || "student");
    }
  }, [getItem]);

  const menuItems: MenuItem[] = [
    {
      to: "/dashboard",
      icon: <Home size={20} />,
      label: "Dashboard",
      role: ["student", "admin", "superadmin"],
    },
    {
      to: "/assessments",
      icon: <BookOpen size={20} />,
      label: "Assessments",
      role: ["student", "admin", "superadmin"],
      children: [
        {
          to: "/assessments/available",
          label: "Available Tests",
          role: ["student", "admin", "superadmin"],
        },
        {
          to: "/assessments/completed",
          label: "Completed Tests",
          role: ["student", "admin", "superadmin"],
        },
      ],
    },
    {
      to: "/certificates",
      icon: <Award size={20} />,
      label: "Certificates",
      role: ["student", "admin", "superadmin"],
    },
    {
      to: "/admin/dashboard",
      icon: <BarChart2 size={20} />,
      label: "Admin Dashboard",
      role: ["admin", "superadmin"],
    },
    {
      to: "/admin/users",
      icon: <Users size={20} />,
      label: "User Management",
      role: ["admin", "superadmin"],
    },
    {
      to: "/admin/questions",
      icon: <FileQuestion size={20} />,
      label: "Question Bank",
      role: ["admin", "superadmin"],
    },
    {
      to: "/reports",
      icon: <FileText size={20} />,
      label: "Reports",
      role: ["admin", "superadmin"],
    },
    {
      to: "/settings",
      icon: <Settings size={20} />,
      label: "Settings",
      role: ["student", "admin", "superadmin"],
    },
    {
      to: "/help",
      icon: <HelpCircle size={20} />,
      label: "Help & Support",
      role: ["student", "admin", "superadmin"],
    },
  ];

  const toggleSubMenu = (label: string) => {
    setActiveItems((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  useEffect(() => {
    // Auto expand submenu based on current route
    menuItems.forEach((item) => {
      if (item.children) {
        const shouldExpand = item.children.some((child) =>
          location.pathname.startsWith(child.to)
        );
        if (shouldExpand) {
          setActiveItems((prev) => ({
            ...prev,
            [item.label]: true,
          }));
        }
      }
    });
  }, [location.pathname]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-y-0 left-0 z-20 w-64 bg-background border-r shadow-sm pt-16 transition-transform duration-200 ease-in-out transform md:translate-x-0">
      <ScrollArea className="h-full py-4">
        <div className="px-4 space-y-4">
          <div className="space-y-1">
            {menuItems
              .filter((item) => item.role.includes(userRole))
              .map((item) => (
                <div key={item.to}>
                  {item.children ? (
                    <>
                      <NavItem
                        to={item.to}
                        icon={item.icon}
                        label={item.label}
                        isActive={location.pathname === item.to}
                        hasChildren={!!item.children}
                        isOpen={activeItems[item.label]}
                        onClick={() => toggleSubMenu(item.label)}
                      />
                      {activeItems[item.label] && (
                        <div className="ml-8 my-1 space-y-1">
                          {item.children
                            .filter((child) => child.role.includes(userRole))
                            .map((child) => (
                              <NavLink
                                key={child.to}
                                to={child.to}
                                className={({ isActive }) =>
                                  cn(
                                    "flex items-center px-3 py-1.5 rounded-md text-sm transition-colors",
                                    isActive
                                      ? "bg-primary/10 text-primary font-medium"
                                      : "hover:bg-muted"
                                  )
                                }
                              >
                                {child.label}
                              </NavLink>
                            ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <NavItem
                      to={item.to}
                      icon={item.icon}
                      label={item.label}
                      isActive={location.pathname === item.to}
                    />
                  )}
                </div>
              ))}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}