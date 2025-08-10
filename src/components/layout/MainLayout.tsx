import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useTheme } from "@/hooks/useTheme";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import { Toaster } from "@/components/ui/sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";

export default function MainLayout() {
  const { theme } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { getItem } = useLocalStorage();
  const navigate = useNavigate();

  useEffect(() => {
    const token = getItem("token");
    const user = getItem("user");
    
    if (token && user) {
      setIsAuthenticated(true);
    } else {
      navigate("/login");
    }
  }, [getItem, navigate]);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  if (!isAuthenticated) {
    return <Outlet />;
  }

  return (
    <div className={`min-h-screen flex flex-col ${theme}`}>
      <Navbar toggleSidebar={toggleSidebar} />
      <div className="flex flex-1">
        <Sidebar isOpen={isSidebarOpen} />
        <main className={`flex-1 p-4 transition-all ${isSidebarOpen ? 'md:ml-64' : ''}`}>
          <div className="container mx-auto py-4">
            <Outlet />
          </div>
        </main>
      </div>
      <Footer />
      <Toaster />
    </div>
  );
}