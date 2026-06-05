import { Link } from "@tanstack/react-router";
import { Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { HOTEL_NAME } from "@/lib/constants";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-serif text-xl font-semibold text-primary">
          <Utensils className="h-5 w-5 text-accent" />
          <span>{HOTEL_NAME}</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
          <Link to="/" className="transition hover:text-foreground">Home</Link>
          <Link to="/menu" className="transition hover:text-foreground">Menu</Link>
          <a href="/#about" className="transition hover:text-foreground">About</a>
          <a href="/#offers" className="transition hover:text-foreground">Offers</a>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
            <Link to="/auth">Business Login</Link>
          </Button>
          <Button asChild size="sm" className="sm:hidden">
            <Link to="/auth">Login</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
