import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Menu,
  Home,
  User,
  Users,
  MapPin,
  FolderOpen,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { DashboardPage } from "../pages/DashboardPage";
import { ProfilePage } from "../pages/ProfilePage";
import { NomineePage } from "../pages/NomineePage";
import { AddressPage } from "../pages/AddressPage";
import { InvestmentCategoriesPage } from "../pages/InvestmentCategoriesPage";
import { KYCPage } from "../pages/KYCPage";
import { cn } from "@/lib/utils";

type Page =
  | "dashboard"
  | "profile"
  | "nominee"
  | "address"
  | "categories"
  | "kyc";

const menuItems = [
  { id: "dashboard" as Page, label: "Dashboard", icon: Home },
  { id: "profile" as Page, label: "Profile", icon: User },
  { id: "nominee" as Page, label: "Nominee Details", icon: Users },
  { id: "address" as Page, label: "Address", icon: MapPin },
  {
    id: "categories" as Page,
    label: "Investment Categories",
    icon: FolderOpen,
  },
  { id: "kyc" as Page, label: "KYC Verification", icon: ShieldCheck },
];

export function DashboardLayout() {
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout: authLogout } = useAuth();
  const { clear: clearIdentity } = useInternetIdentity();

  const handleLogout = () => {
    clearIdentity();
    authLogout();
  };

  const handleNavigation = (page: Page) => {
    setCurrentPage(page);
    setSidebarOpen(false);
  };

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardPage />;
      case "profile":
        return <ProfilePage />;
      case "nominee":
        return <NomineePage />;
      case "address":
        return <AddressPage />;
      case "categories":
        return <InvestmentCategoriesPage />;
      case "kyc":
        return <KYCPage />;
      default:
        return <DashboardPage />;
    }
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-2xl font-serif font-bold text-sidebar-primary">
          Nivesh<span className="text-secondary">Track</span>
        </h1>
        <p className="text-sm text-sidebar-foreground/60 mt-1">
          Investment Tracking
        </p>
      </div>

      <ScrollArea className="flex-1 py-4">
        <nav className="space-y-1 px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <Button
                key={item.id}
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start",
                  isActive &&
                    "bg-sidebar-accent text-sidebar-accent-foreground"
                )}
                onClick={() => handleNavigation(item.id)}
              >
                <Icon className="mr-3 h-5 w-5" />
                {item.label}
              </Button>
            );
          })}
        </nav>
      </ScrollArea>

      <div className="p-4 border-t border-sidebar-border">
        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col bg-sidebar border-r border-sidebar-border">
        <SidebarContent />
      </aside>

      <header className="lg:hidden sticky top-0 z-40 bg-card border-b border-border">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-xl font-serif font-bold text-primary">
            Nivesh<span className="text-secondary">Track</span>
          </h1>
          <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72 bg-sidebar">
              <SidebarContent />
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="lg:pl-72">
        <div className="px-4 py-6 lg:px-8">{renderPage()}</div>
      </main>

      <footer className="lg:pl-72 border-t border-border bg-card">
        <div className="px-4 py-6 lg:px-8 text-center text-sm text-muted-foreground">
          © 2026. Built with ❤️ using{" "}
          <a
            href="https://caffeine.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
