import { Link } from "react-router-dom";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background border-t py-6">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-semibold text-lg mb-2">Test School</h3>
            <p className="text-muted-foreground text-sm">
              Comprehensive competency assessment platform for educational institutions and organizations.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-2">Quick Links</h3>
            <ul className="space-y-1">
              <li>
                <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">Home</Link>
              </li>
              <li>
                <Link to="/assessments" className="text-sm text-muted-foreground hover:text-foreground">Assessments</Link>
              </li>
              <li>
                <Link to="/certificates" className="text-sm text-muted-foreground hover:text-foreground">Certificates</Link>
              </li>
              <li>
                <Link to="/help" className="text-sm text-muted-foreground hover:text-foreground">Help & Support</Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-2">Contact</h3>
            <address className="not-italic text-sm text-muted-foreground">
              <p>Email: support@testschool.edu</p>
              <p>Phone: +1 (555) 123-4567</p>
              <p>Address: 123 Education St, Knowledge City</p>
            </address>
          </div>
        </div>
        
        <div className="mt-8 pt-4 border-t text-center text-sm text-muted-foreground">
          <p>© {currentYear} Test School. All rights reserved.</p>
          <div className="mt-1 space-x-4">
            <Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-foreground">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}