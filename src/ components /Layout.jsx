import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

function Wordmark() {
  return (
    <Link to="/" className="flex items-baseline gap-1.5 group">
      <span className="text-[1.0625rem] font-semibold tracking-tight text-foreground">
        BriefCraft
      </span>
      <span className="text-[1.0625rem] font-semibold tracking-tight text-primary">AI</span>
    </Link>
  );
}

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 md:px-6">
          <Wordmark />

          <nav className="hidden items-center gap-6 md:flex">
            <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted-foreground">
              CodeCrafters India
            </span>
            <Link
              to="/history"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              My Brief History
            </Link>
            <Link
              to="/"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              New Brief
            </Link>
            <Link
              to="/"
              className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Start a Brief
            </Link>
          </nav>

          <div className="md:hidden">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border text-foreground"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px] p-0">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <div className="flex flex-col gap-1 p-6 pt-14">
                  <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted-foreground">
                    CodeCrafters India
                  </span>
                  <Link
                    to="/history"
                    onClick={() => setMenuOpen(false)}
                    className="mt-4 rounded-lg px-3 py-3 text-[15px] font-medium text-foreground hover:bg-secondary"
                  >
                    My Brief History
                  </Link>
                  <Link
                    to="/"
                    onClick={() => setMenuOpen(false)}
                    className="mt-1 rounded-lg px-3 py-3 text-[15px] font-medium text-foreground hover:bg-secondary"
                  >
                    New Brief
                  </Link>
                  <Link
                    to="/"
                    onClick={() => setMenuOpen(false)}
                    className="mt-1 rounded-lg bg-primary px-3 py-3 text-center text-[15px] font-medium text-primary-foreground"
                  >
                    Start a Brief
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="pt-16">{children}</main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between md:px-6">
          <span className="font-semibold tracking-tight text-foreground">BriefCraft AI</span>
          <span>Structure before code — clarity for every client project.</span>
        </div>
      </footer>
    </div>
  );
}
