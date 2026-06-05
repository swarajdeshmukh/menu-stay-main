import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { usernameToEmail, HOTEL_NAME } from "@/lib/constants";
import { ensureDefaultAdmin } from "@/lib/admin.functions";
import { useServerFn } from "@tanstack/react-start";
import { Lock } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: `Business Login — ${HOTEL_NAME}` }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const seed = useServerFn(ensureDefaultAdmin);

  useEffect(() => {
    seed().catch(() => {});
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin" });
    });
  }, [navigate, seed]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const email = usernameToEmail(username);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error("Invalid credentials");
    toast.success("Welcome back!");
    navigate({ to: "/admin" });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/40 px-4">
      <Card className="w-full max-w-md p-8">
        <div className="mb-6 text-center">
          <Lock className="mx-auto h-8 w-8 text-accent" />
          <h1 className="mt-3 font-serif text-3xl font-semibold">Business Login</h1>
          <p className="mt-1 text-sm text-muted-foreground">Sign in to manage {HOTEL_NAME}</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="u">Username</Label>
            <Input id="u" value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="p">Password</Label>
            <Input id="p" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Signing in…" : "Sign In"}</Button>
        </form>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Default: <code className="rounded bg-muted px-1.5 py-0.5">amantran_1313</code> / <code className="rounded bg-muted px-1.5 py-0.5">Sid@123</code>
        </p>
      </Card>
    </div>
  );
}
