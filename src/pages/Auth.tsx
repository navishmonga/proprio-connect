import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { setCredentials } from "@/store/slices/authSlice";
import type { AppDispatch } from "@/store";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { apiClient } from "@/lib/apiClient";
import type { UserRole } from "@/types";
import { toast } from "sonner";
import { Building2, Shield, User, Wrench, CheckCircle } from "lucide-react";

export default function Auth() {
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<string>(
    searchParams.get("tab") || "login",
  );

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Register form
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regRole, setRegRole] = useState<UserRole>("tenant");

  // Forgot / Reset password
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetToken, setResetToken] = useState(searchParams.get("token") || "");
  const [newPassword, setNewPassword] = useState("");

  const redirectAfterLogin = (role: string) => {
    if (role === "owner" || role === "landlord") {
      navigate("/owner/dashboard");
    } else if (role === "manager") {
      navigate("/manager/dashboard");
    } else {
      navigate("/tenant/dashboard");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiClient.auth.login({
        email: loginEmail,
        password: loginPassword,
      });
      localStorage.setItem("auth_token", res.token);
      localStorage.setItem("auth_user", JSON.stringify(res.user));
      // FE-01 fix: sync auth state to Redux store
      dispatch(setCredentials({ user: res.user, token: res.token }));
      toast.success(`Welcome back, ${res.user.name}!`);
      redirectAfterLogin(res.user.role);
    } catch (err: any) {
      toast.error(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    // FE-07 fix: client-side password strength validation matching backend DTO regex
    if (regPassword.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }
    const passwordRegex = /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/;
    if (!passwordRegex.test(regPassword)) {
      toast.error("Password must contain at least one uppercase letter, one lowercase letter, and one number or special character.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.auth.register({
        name: regName,
        email: regEmail,
        password: regPassword,
        role: regRole,
        phone: regPhone || undefined,
      });
      localStorage.setItem("auth_token", res.token);
      localStorage.setItem("auth_user", JSON.stringify(res.user));
      // FE-01 fix: sync auth state to Redux store
      dispatch(setCredentials({ user: res.user, token: res.token }));
      toast.success("Account created successfully!");
      redirectAfterLogin(res.user.role);
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiClient.auth.forgotPassword(forgotEmail);
      toast.success(res.message);
      if (res.resetToken) {
        setResetToken(res.resetToken);
        setActiveTab("reset");
        toast.info("Demo reset token auto-filled for testing!");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to request password reset");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiClient.auth.resetPassword({
        token: resetToken,
        newPassword,
      });
      toast.success(res.message);
      setActiveTab("login");
    } catch (err: any) {
      toast.error(err.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // SEC-05 fix: read tokens from URL fragment (#) instead of query string
    const hash = window.location.hash.slice(1); // strip leading '#'
    if (!hash) return;
    const hashParams = new URLSearchParams(hash);
    const oauthToken = hashParams.get("token");
    const oauthRole = hashParams.get("role");

    if (oauthToken && oauthRole) {
      // Clear the fragment immediately so tokens aren't re-consumed on re-render
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      localStorage.setItem("auth_token", oauthToken);
      apiClient.auth
        .me(true)
        .then((user) => {
          localStorage.setItem("auth_user", JSON.stringify(user));
          dispatch(setCredentials({ user, token: oauthToken }));
          toast.success(`Welcome, ${user.name}! Signed in with Google.`);
          redirectAfterLogin(user.role);
        })
        .catch(() => {
          redirectAfterLogin(oauthRole);
        });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Real Google OAuth redirect
  const handleGoogleLogin = () => {
    const returnUrl = window.location.origin;
    const backendUrl =
      import.meta.env.VITE_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:3000';
    window.location.href = `${backendUrl}/api/v1/auth/google?returnUrl=${encodeURIComponent(returnUrl)}`;
  };


  // Quick Demo Logins

  const quickLogin = async (email: string) => {
    setLoading(true);
    try {
      const res = await apiClient.auth.login({
        email,
        password: "Password123!",
      });
      localStorage.setItem("auth_token", res.token);
      // FE-01 fix: sync to Redux
      dispatch(setCredentials({ user: res.user, token: res.token }));
      toast.success(`Logged in as ${res.user.name} (${res.user.role})`);
      redirectAfterLogin(res.user.role);
    } catch (err: any) {
      toast.error(err.message || "Quick login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Panel */}
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-primary via-primary/90 to-primary-hover p-12 text-primary-foreground lg:flex">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-background/15 backdrop-blur">
            <span className="text-xl font-bold">PC</span>
          </div>
          <span className="text-xl font-semibold tracking-tight">ProprioConnect</span>
        </Link>

        <div className="space-y-6 max-w-lg">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Streamlined Multi-Tenant Property Operations
          </h1>
          <p className="text-lg text-primary-foreground/90 leading-relaxed">
            Enterprise-grade management connecting Owners, Property Managers, and Tenants into one unified platform.
          </p>

          <div className="space-y-4 pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background/15">
                <Building2 className="h-5 w-5" />
              </div>
              <span className="font-medium">Multi-building & unit level portfolio management</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background/15">
                <Wrench className="h-5 w-5" />
              </div>
              <span className="font-medium">End-to-end maintenance workflow tracking</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background/15">
                <Shield className="h-5 w-5" />
              </div>
              <span className="font-medium">Automated rent schedules & Stripe test simulation</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-primary-foreground/70">
          © 2026 ProprioConnect. All rights reserved.
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex w-full flex-col items-center justify-center p-6 lg:w-1/2 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <span className="text-xl font-bold">PC</span>
              </div>
              <span className="text-xl font-bold">ProprioConnect</span>
            </Link>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="register">Create Account</TabsTrigger>
            </TabsList>

            {/* LOGIN TAB */}
            <TabsContent value="login">
              <Card className="border-border/60 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">Sign in to your account</CardTitle>
                  <CardDescription>
                    Enter your email and password to access your dashboard.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email">Email Address</Label>
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="you@example.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="login-password">Password</Label>
                        <Button
                          type="button"
                          variant="link"
                          className="px-0 h-auto text-xs text-primary"
                          onClick={() => setActiveTab("forgot")}
                        >
                          Forgot password?
                        </Button>
                      </div>
                      <Input
                        id="login-password"
                        type="password"
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Signing in..." : "Sign In"}
                    </Button>
                  </form>

                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                      <Separator />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full gap-2 border-border/80"
                    onClick={handleGoogleLogin}
                    disabled={loading}
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    Continue with Google
                  </Button>

                  {/* QUICK DEMO LOGINS */}
                  <div className="pt-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                      Demo / Quick Login:
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="text-xs px-2 truncate"
                        onClick={() => quickLogin("owner@proprio.com")}
                      >
                        👑 Owner
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="text-xs px-2 truncate"
                        onClick={() => quickLogin("manager1@proprio.com")}
                      >
                        🏢 Manager
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="text-xs px-2 truncate"
                        onClick={() => quickLogin("tenant1@proprio.com")}
                      >
                        👤 Tenant
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* REGISTER TAB */}
            <TabsContent value="register">
              <Card className="border-border/60 shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">Create your account</CardTitle>
                  <CardDescription>
                    Select your operational role and get started.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Account Role (RBAC)</Label>
                      <RadioGroup
                        value={regRole}
                        onValueChange={(val: any) => setRegRole(val)}
                        className="grid grid-cols-3 gap-2"
                      >
                        <div>
                          <RadioGroupItem value="owner" id="r-owner" className="peer sr-only" />
                          <Label
                            htmlFor="r-owner"
                            className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer text-center"
                          >
                            <Building2 className="mb-1 h-4 w-4" />
                            <span className="text-xs font-semibold">Owner</span>
                          </Label>
                        </div>
                        <div>
                          <RadioGroupItem value="manager" id="r-manager" className="peer sr-only" />
                          <Label
                            htmlFor="r-manager"
                            className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer text-center"
                          >
                            <Shield className="mb-1 h-4 w-4" />
                            <span className="text-xs font-semibold">Manager</span>
                          </Label>
                        </div>
                        <div>
                          <RadioGroupItem value="tenant" id="r-tenant" className="peer sr-only" />
                          <Label
                            htmlFor="r-tenant"
                            className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer text-center"
                          >
                            <User className="mb-1 h-4 w-4" />
                            <span className="text-xs font-semibold">Tenant</span>
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reg-name">Full Name</Label>
                      <Input
                        id="reg-name"
                        placeholder="John Doe"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reg-email">Email Address</Label>
                      <Input
                        id="reg-email"
                        type="email"
                        placeholder="you@example.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reg-phone">Phone Number (Optional)</Label>
                      <Input
                        id="reg-phone"
                        type="tel"
                        placeholder="+1 (555) 123-4567"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reg-password">Password</Label>
                      <Input
                        id="reg-password"
                        type="password"
                        placeholder="Minimum 8 characters (Upper, lower, number)"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        required
                      />
                      {regPassword && (
                        <div className="text-xs space-y-1 mt-1 p-2 rounded bg-muted/50 border border-border/50">
                          <p className={regPassword.length >= 8 ? "text-emerald-600 dark:text-emerald-400 font-medium" : "text-muted-foreground"}>
                            {regPassword.length >= 8 ? "✓" : "○"} At least 8 characters
                          </p>
                          <p className={/[A-Z]/.test(regPassword) && /[a-z]/.test(regPassword) ? "text-emerald-600 dark:text-emerald-400 font-medium" : "text-muted-foreground"}>
                            {/[A-Z]/.test(regPassword) && /[a-z]/.test(regPassword) ? "✓" : "○"} Uppercase and lowercase letters
                          </p>
                          <p className={/(\d|\W)/.test(regPassword) ? "text-emerald-600 dark:text-emerald-400 font-medium" : "text-muted-foreground"}>
                            {/(\d|\W)/.test(regPassword) ? "✓" : "○"} At least one number or symbol
                          </p>
                        </div>
                      )}
                    </div>

                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Creating Account..." : "Create Account"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* FORGOT PASSWORD TAB */}
            <TabsContent value="forgot">
              <Card className="border-border/60 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-xl">Reset Password</CardTitle>
                  <CardDescription>
                    Enter your email address to receive password reset instructions.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="forgot-email">Account Email</Label>
                      <Input
                        id="forgot-email"
                        type="email"
                        placeholder="you@example.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Sending..." : "Send Reset Link"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full text-xs"
                      onClick={() => setActiveTab("login")}
                    >
                      Back to Sign In
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* SET NEW PASSWORD TAB */}
            <TabsContent value="reset">
              <Card className="border-border/60 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-xl">Set New Password</CardTitle>
                  <CardDescription>
                    Enter your reset token and new secure password.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="reset-token">Reset Token</Label>
                      <Input
                        id="reset-token"
                        placeholder="Paste reset token"
                        value={resetToken}
                        onChange={(e) => setResetToken(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <Input
                        id="new-password"
                        type="password"
                        placeholder="Minimum 8 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Updating..." : "Update Password"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full text-xs"
                      onClick={() => setActiveTab("login")}
                    >
                      Back to Sign In
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
