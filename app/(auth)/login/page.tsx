"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(circle_at_top,_#0b1120_0,_#020617_45%,_#020014_100%)] p-4">
      <div className="valk-panel w-full max-w-md p-6">
        <div className="mb-4 space-y-1">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-valk-cyan-soft" />
            <p className="text-lg font-semibold tracking-tight">VALKYRION OPS</p>
          </div>
          <p className="valk-data-label">SECURE ACCESS PORTAL</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          {error && (
            <Alert variant="destructive" className="bg-status-critical/10 border-status-critical/30">
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-1.5">
            <label htmlFor="email" className="valk-data-label">
              EMAIL
            </label>
            <Input
              id="email"
              type="email"
              placeholder="admin@valkyrion.ops"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-slate-900/80 border-slate-800 text-slate-100 font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="password" className="valk-data-label">
              PASSWORD
            </label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-slate-900/80 border-slate-800 text-slate-100 font-mono text-xs"
            />
          </div>
          <Button
            type="submit"
            className="valk-button-primary w-full"
            disabled={loading}
          >
            {loading ? "AUTHENTICATING..." : "SIGN IN"}
          </Button>
        </form>
        <div className="mt-6 pt-4 border-t border-slate-800/70">
          <p className="valk-data-label mb-2">DEMO CREDENTIALS</p>
          <div className="font-mono text-[10px] text-slate-500 space-y-1">
            <div>Admin: admin@valkyrion.ops / Admin123!</div>
            <div>Commander: commander.east@valkyrion.ops / Commander123!</div>
            <div>Analyst: analyst.bs@valkyrion.ops / Analyst123!</div>
            <div>Viewer: viewer.demo@valkyrion.ops / Viewer123!</div>
          </div>
        </div>
      </div>
    </div>
  );
}

