import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Link, useNavigate } from "react-router-dom";
import { Chrome, Facebook } from "lucide-react";

export default function Auth() {
  const [role, setRole] = useState<"tenant" | "landlord">("tenant");
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock login - redirect based on role
    if (role === "tenant") {
      navigate("/tenant/dashboard");
    } else {
      navigate("/landlord/dashboard");
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock signup - redirect based on role
    if (role === "tenant") {
      navigate("/tenant/dashboard");
    } else {
      navigate("/landlord/dashboard");
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Panel - Branding */}
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-primary to-primary-hover p-12 text-primary-foreground lg:flex">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-background/10 backdrop-blur">
            <span className="text-xl font-bold">PT</span>
          </div>
          <span className="text-xl font-semibold">PropTech</span>
        </Link>
        
        <div className="space-y-6">
          <h1 className="text-4xl font-bold leading-tight">
            Streamline Your Property Management
          </h1>
          <p className="text-lg opacity-90">
            Join thousands of landlords and tenants using PropTech to manage properties, communications, and maintenance efficiently.
          </p>
          <div className="space-y-4 pt-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background/10">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span>Real-time communication</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background/10">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span>Efficient maintenance tracking</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background/10">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span>Transparent payment visibility</span>
            </div>
          </div>
        </div>

        <p className="text-sm opacity-75">
          © 2025 PropTech. All rights reserved.
        </p>
      </div>

      {/* Right Panel - Auth Forms */}
      <div className="flex w-full flex-col items-center justify-center p-8 lg:w-1/2">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <span className="text-xl font-bold text-primary-foreground">PT</span>
              </div>
              <span className="text-xl font-semibold">PropTech</span>
            </Link>
          </div>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Log In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <Card>
                <CardHeader>
                  <CardTitle>Welcome back</CardTitle>
                  <CardDescription>
                    Enter your credentials to access your account
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-3">
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="w-full gap-2"
                      >
                        <Chrome className="h-5 w-5" />
                        Continue with Google
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="w-full gap-2"
                      >
                        <Facebook className="h-5 w-5" />
                        Continue with Facebook
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="w-full gap-2"
                      >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                        </svg>
                        Continue with Apple
                      </Button>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <Separator />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">Or continue with email</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="login-role">I am a</Label>
                      <RadioGroup
                        id="login-role"
                        value={role}
                        onValueChange={(value) => setRole(value as "tenant" | "landlord")}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="tenant" id="login-tenant" />
                          <Label htmlFor="login-tenant" className="font-normal">Tenant</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="landlord" id="login-landlord" />
                          <Label htmlFor="login-landlord" className="font-normal">Landlord</Label>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="login-email">Email</Label>
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="you@example.com"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="login-password">Password</Label>
                        <button type="button" className="text-sm text-primary hover:underline">
                          Forgot password?
                        </button>
                      </div>
                      <Input
                        id="login-password"
                        type="password"
                        required
                      />
                    </div>

                    <Button type="submit" className="w-full">
                      Log In
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="signup">
              <Card>
                <CardHeader>
                  <CardTitle>Create an account</CardTitle>
                  <CardDescription>
                    Choose your role to get started
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSignup} className="space-y-4">
                    <div className="space-y-3">
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="w-full gap-2"
                      >
                        <Chrome className="h-5 w-5" />
                        Sign up with Google
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="w-full gap-2"
                      >
                        <Facebook className="h-5 w-5" />
                        Sign up with Facebook
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="w-full gap-2"
                      >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                        </svg>
                        Sign up with Apple
                      </Button>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <Separator />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">Or continue with email</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-role">I am a</Label>
                      <RadioGroup
                        id="signup-role"
                        value={role}
                        onValueChange={(value) => setRole(value as "tenant" | "landlord")}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="tenant" id="signup-tenant" />
                          <Label htmlFor="signup-tenant" className="font-normal">Tenant</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="landlord" id="signup-landlord" />
                          <Label htmlFor="signup-landlord" className="font-normal">Landlord</Label>
                        </div>
                      </RadioGroup>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-name">Full Name</Label>
                      <Input
                        id="signup-name"
                        type="text"
                        placeholder="John Doe"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-email">Email</Label>
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder="you@example.com"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-phone">Phone Number</Label>
                      <Input
                        id="signup-phone"
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        required
                      />
                    </div>

                    {role === "tenant" && (
                      <div className="space-y-2">
                        <Label htmlFor="signup-unit">Unit Number</Label>
                        <Input
                          id="signup-unit"
                          type="text"
                          placeholder="e.g., 4B"
                        />
                      </div>
                    )}

                    {role === "landlord" && (
                      <div className="space-y-2">
                        <Label htmlFor="signup-company">Company Name (Optional)</Label>
                        <Input
                          id="signup-company"
                          type="text"
                          placeholder="Your Property Management Co."
                        />
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="signup-password">Password</Label>
                      <Input
                        id="signup-password"
                        type="password"
                        required
                      />
                    </div>

                    <p className="text-xs text-muted-foreground">
                      By signing up, you agree to our{" "}
                      <a href="#" className="text-primary hover:underline">Terms of Service</a>
                      {" "}and{" "}
                      <a href="#" className="text-primary hover:underline">Privacy Policy</a>
                    </p>

                    <Button type="submit" className="w-full">
                      Create Account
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
