import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Eye, EyeOff } from "lucide-react";
import { PolycabLogo } from "@/components/shell/polycab-logo";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@polycab.com");
  const [password, setPassword] = useState("Client123!");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate({ to: "/dashboard" });
  }, [user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const result = login(email, password);
      setLoading(false);
      if (result.ok) {
        toast.success("Signed in", { description: "Welcome to Polycab CapEx Manager." });
        navigate({ to: "/dashboard" });
      } else {
        toast.error("Sign-in failed", { description: result.error });
      }
    }, 250);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, var(--accent) 0, transparent 40%), radial-gradient(circle at 80% 60%, var(--accent) 0, transparent 35%)",
          }}
        />
        <div className="relative flex items-center gap-3">
          <PolycabLogo />
          <div className="leading-tight">
            <div className="font-serif text-lg">Polycab India</div>
            <div className="text-[11px] uppercase tracking-[0.2em] opacity-70">
              Internal Platform
            </div>
          </div>
        </div>

        <div className="relative space-y-5 max-w-md">
          <h1 className="font-serif text-5xl leading-tight">
            CapEx Manager
          </h1>
          <p className="text-sm leading-relaxed text-primary-foreground/75">
            A single source of truth for Capital Expenditure analysis, multi-tier approvals
            and decision-making across the enterprise. Governed, auditable, transparent.
          </p>
          <div className="flex flex-wrap gap-2 pt-2 text-[11px] uppercase tracking-wider text-primary-foreground/60">
            <span className="rounded-full border border-primary-foreground/15 px-3 py-1">Governance</span>
            <span className="rounded-full border border-primary-foreground/15 px-3 py-1">ROI · NPV · Payback</span>
            <span className="rounded-full border border-primary-foreground/15 px-3 py-1">Audit-ready</span>
          </div>
        </div>

        <div className="relative text-[11px] uppercase tracking-wider text-primary-foreground/50">
          Confidential · For authorised personnel only
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm space-y-8">
          <div className="flex items-center gap-3 lg:hidden">
            <PolycabLogo />
            <div className="leading-tight">
              <div className="font-serif text-base">Polycab India</div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                CapEx Manager
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-serif text-3xl text-foreground">Sign in</h2>
            <p className="text-sm text-muted-foreground">
              Use your Polycab corporate credentials.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90"
              disabled={loading}
            >
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <Card className="border-dashed bg-muted/30 shadow-none">
            <CardContent className="space-y-1 px-4 py-3 text-xs">
              <div className="font-medium text-foreground">Demo credentials</div>
              <div className="text-muted-foreground">
                <span className="font-mono">admin@polycab.com</span>
                <span className="mx-1.5 opacity-50">·</span>
                <span className="font-mono">Client123!</span>
              </div>
            </CardContent>
          </Card>

          <p className="text-center text-[11px] uppercase tracking-wider text-muted-foreground">
            Polycab India — Internal Use Only · Confidential
          </p>
        </div>
      </div>
    </div>
  );
}
