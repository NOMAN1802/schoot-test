import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sheet, 
  SheetContent, 
  SheetTrigger 
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useAuth } from '../../hooks/useAuth';
import { Menu, X, ChevronDown } from 'lucide-react';

export default function Navbar() {
  const { isAuthenticated, user, logout, isAdmin, isStudent, isSupervisor } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const handleLogout = () => {
    logout();
    navigate('/');
  };
  
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className="text-xl font-bold text-blue-600">
              Test School
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-4">
            <Link to="/" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
              Home
            </Link>
            
            {isAuthenticated && isStudent && (
              <>
                <Link to="/assessments" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                  My Assessments
                </Link>
                <Link to="/certificates" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                  My Certificates
                </Link>
              </>
            )}
            
            {isAuthenticated && (isAdmin || isSupervisor) && (
              <div className="relative group">
                <button className="flex items-center text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">
                  Admin
                  <ChevronDown className="ml-1 h-4 w-4" />
                </button>
                <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg hidden group-hover:block z-10">
                  <div className="py-1">
                    <Link 
                      to="/admin/users" 
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      User Management
                    </Link>
                    <Link 
                      to="/admin/assessments" 
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Assessments
                    </Link>
                    <Link 
                      to="/admin/certificates" 
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Certificates
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </nav>
          
          {/* Authentication */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-700">
                  Welcome, {user?.name}
                </span>
                <Button 
                  variant="outline"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </div>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline">Log in</Button>
                </Link>
                <Link to="/register">
                  <Button>Sign up</Button>
                </Link>
              </>
            )}
          </div>
          
          {/* Mobile menu button */}
          <div className="md:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between pb-4 border-b">
                    <div className="font-semibold text-lg">Test School</div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                  
                  <nav className="flex flex-col space-y-4 pt-4">
                    <Link 
                      to="/" 
                      className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-base font-medium"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Home
                    </Link>
                    
                    {isAuthenticated && isStudent && (
                      <>
                        <Link 
                          to="/assessments" 
                          className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-base font-medium"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          My Assessments
                        </Link>
                        <Link 
                          to="/certificates" 
                          className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-base font-medium"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          My Certificates
                        </Link>
                      </>
                    )}
                    
                    {isAuthenticated && (isAdmin || isSupervisor) && (
                      <>
                        <div className="px-3 py-2 text-sm font-semibold text-gray-500">
                          Admin
                        </div>
                        <Link 
                          to="/admin/users" 
                          className="text-gray-700 hover:text-blue-600 px-6 py-2 rounded-md text-base font-medium"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          User Management
                        </Link>
                        <Link 
                          to="/admin/assessments" 
                          className="text-gray-700 hover:text-blue-600 px-6 py-2 rounded-md text-base font-medium"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Assessments
                        </Link>
                        <Link 
                          to="/admin/certificates" 
                          className="text-gray-700 hover:text-blue-600 px-6 py-2 rounded-md text-base font-medium"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Certificates
                        </Link>
                      </>
                    )}
                  </nav>
                  
                  <div className="mt-auto pt-6 border-t">
                    {isAuthenticated ? (
                      <div className="space-y-4">
                        <p className="text-sm font-medium text-gray-700">
                          Signed in as <span className="font-semibold">{user?.name}</span>
                        </p>
                        <Button 
                          className="w-full" 
                          variant="outline"
                          onClick={() => {
                            handleLogout();
                            setMobileMenuOpen(false);
                          }}
                        >
                          Logout
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <Link 
                          to="/login" 
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <Button className="w-full" variant="outline">
                            Log in
                          </Button>
                        </Link>
                        <Link 
                          to="/register" 
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <Button className="w-full">Sign up</Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}