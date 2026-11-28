import { Button } from "@/components/ui/button";
import { AnimatedGradient, FloatingParticles, GridPattern, AnimatedOrbs, AnimatedBeams } from "@/components/ui/animated-background";
import { BackgroundRippleEffect } from "@/components/ui/background-ripple-effect";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { Timeline } from "@/components/ui/timeline";
import { FadeInText } from "@/components/ui/text-animations";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedCounter } from "@/components/ui/animated-numbers";
import { AnimatedTestimonials } from "@/components/ui/animated-testimonials";
import { CardSpotlight } from "@/components/ui/card-spotlight";
import { cn } from "@/lib/utils";
import { MessageSquare, Wrench, DollarSign, Shield, Bell, TrendingUp, UserCheck, Building2, Home, Key, FileText, CheckCircle2, Sparkles, Moon, Sun, Monitor } from "lucide-react";
import { Link } from "react-router-dom";
import { useTheme } from "@/components/ThemeProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Landing() {
  const { theme, setTheme } = useTheme();
  const features = [
    {
      icon: Shield,
      title: "Multi-Tenancy & RBAC",
      description: "Dedicated organization workspaces with role-based access for Owners, Property Managers, and Tenants.",
      gradient: "from-blue-500/20 to-cyan-500/10",
      header: (
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-transparent rounded-t-xl" />
      ),
    },
    {
      icon: Wrench,
      title: "Maintenance Tracking",
      description: "Submit, track, and resolve maintenance requests efficiently with photo uploads and status updates.",
      gradient: "from-orange-500/20 to-red-500/10",
      header: (
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-transparent rounded-t-xl" />
      ),
    },
    {
      icon: DollarSign,
      title: "Payment Management",
      description: "Transparent payment tracking with history, due dates, and automated reminders.",
      gradient: "from-green-500/20 to-emerald-500/10",
      header: (
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-transparent to-transparent rounded-t-xl" />
      ),
    },
    {
      icon: Shield,
      title: "Secure & Reliable",
      description: "Enterprise-grade security with role-based access control and data encryption.",
      gradient: "from-purple-500/20 to-indigo-500/10",
      header: (
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-transparent rounded-t-xl" />
      ),
    },
    {
      icon: Bell,
      title: "Smart Notifications",
      description: "Stay informed with real-time alerts for messages, maintenance, and payment updates.",
      gradient: "from-yellow-500/20 to-amber-500/10",
      header: (
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 via-transparent to-transparent rounded-t-xl" />
      ),
    },
    {
      icon: TrendingUp,
      title: "Property Analytics",
      description: "Comprehensive dashboard with insights into maintenance, payments, and tenant satisfaction.",
      gradient: "from-pink-500/20 to-rose-500/10",
      header: (
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 via-transparent to-transparent rounded-t-xl" />
      ),
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Sign Up",
      description: "Create your account as a landlord or tenant in seconds",
    },
    {
      number: "02",
      title: "Connect",
      description: "Link properties and tenants through our intuitive portal",
    },
    {
      number: "03",
      title: "Manage",
      description: "Streamline communication, maintenance, and payments",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <span className="text-lg font-bold text-primary-foreground">PC</span>
            </div>
            <span className="text-lg font-bold tracking-tight">ProprioConnect</span>
          </Link>
          <nav className="flex items-center gap-4">
            {/* Theme Toggle */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Toggle theme">
                  {theme === "light" && <Sun className="h-5 w-5" />}
                  {theme === "dark" && <Moon className="h-5 w-5" />}
                  {theme === "system" && <Monitor className="h-5 w-5" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  <Sun className="mr-2 h-4 w-4" />
                  Light
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  <Moon className="mr-2 h-4 w-4" />
                  Dark
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                  <Monitor className="mr-2 h-4 w-4" />
                  System
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Link to="/auth">
              <Button variant="ghost">Log in</Button>
            </Link>
            <Link to="/auth">
              <Button>Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border py-20 md:py-32">
          {/* Animated background effects */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
          <GridPattern />
          <AnimatedOrbs />
          <AnimatedBeams />
          <AnimatedGradient />
          <FloatingParticles />
          <BackgroundRippleEffect className="z-[1]" />
          
          {/* Additional gradient overlays */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.1),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,hsl(var(--accent)/0.1),transparent_50%)]" />
          
          <div className="container relative z-10 px-4 md:px-6">
            <div className="mx-auto max-w-3xl text-center">
              <FadeInText delay={0}>
                <div className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary backdrop-blur-sm border border-primary/20">
                  🚀 Modern Property Management
                </div>
              </FadeInText>
              
              <FadeInText delay={0.1}>
                <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
                  Simplify <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Landlord-Tenant</span> Communication
                </h1>
              </FadeInText>
              
              <FadeInText delay={0.2}>
                <p className="mb-8 text-lg text-muted-foreground md:text-xl">
                  Real-time chat, maintenance requests, and payment visibility — all in one streamlined platform designed for modern property management.
                </p>
              </FadeInText>
              
              <FadeInText delay={0.3}>
                <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                <Link to="/auth">
                  <Button size="lg" className="group relative w-full overflow-hidden sm:w-auto shadow-colored hover:shadow-glow transition-all duration-300">
                    <span className="relative z-10">Sign Up Free</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary-hover opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-primary/20 hover:bg-primary/5 hover:border-primary/40 transition-all duration-300">
                  Request Demo
                </Button>
                </div>
              </FadeInText>
              
              {/* Floating elements */}
              <FadeInText delay={0.4}>
                <div className="mt-16 grid grid-cols-3 gap-8 text-center">
                <CardSpotlight className="p-4">
                  <div className="text-2xl font-bold text-primary">
                    <AnimatedCounter end={500} suffix="+" duration={2} />
                  </div>
                  <div className="text-sm text-muted-foreground">Properties</div>
                </CardSpotlight>
                <CardSpotlight className="p-4">
                  <div className="text-2xl font-bold text-primary">
                    <AnimatedCounter end={98} suffix="%" duration={2} />
                  </div>
                  <div className="text-sm text-muted-foreground">Satisfaction</div>
                </CardSpotlight>
                <CardSpotlight className="p-4">
                  <div className="text-2xl font-bold text-primary">24/7</div>
                  <div className="text-sm text-muted-foreground">Support</div>
                </CardSpotlight>
                </div>
              </FadeInText>
            </div>
            
            {/* Dashboard Preview */}
            <FadeInText delay={0.5}>
              <div className="mt-20 mx-auto max-w-5xl">
                <div className="relative rounded-2xl border border-border/50 bg-card/50 backdrop-blur-xl p-8 shadow-2xl overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
                  <div className="relative">
                    {/* Mock Dashboard UI */}
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="h-20 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center">
                        <Building2 className="h-8 w-8 text-primary" />
                      </div>
                      <div className="h-20 rounded-lg bg-gradient-to-br from-accent/20 to-accent/5 border border-accent/20 flex items-center justify-center">
                        <DollarSign className="h-8 w-8 text-accent" />
                      </div>
                      <div className="h-20 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center">
                        <MessageSquare className="h-8 w-8 text-primary" />
                      </div>
                    </div>
                    <div className="h-32 rounded-lg bg-muted/30 border border-border/50 flex items-center justify-center">
                      <div className="text-center">
                        <Sparkles className="h-6 w-6 text-primary mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">Interactive Dashboard Preview</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </FadeInText>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section className="relative py-20 md:py-24 overflow-hidden bg-muted/20">
          <GridPattern className="opacity-10" />
          <div className="container relative z-10 px-4 md:px-6">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
                Everything You Need in <span className="text-primary">One Place</span>
              </h2>
              <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                Purpose-built features to streamline property management and enhance tenant satisfaction
              </p>
            </div>
            <BentoGrid className="gap-6">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <CardSpotlight
                    key={feature.title}
                    className={cn(
                      index === 0 || index === 4 ? "md:col-span-2" : "",
                      "h-full"
                    )}
                  >
                    <BentoGridItem
                      title={feature.title}
                      description={feature.description}
                      icon={<Icon className="h-6 w-6 text-primary" />}
                      header={feature.header}
                      className="bg-transparent border-0 p-6 h-full"
                    />
                  </CardSpotlight>
                );
              })}
            </BentoGrid>
          </div>
        </section>

        {/* How It Works Timeline */}
        <section className="relative border-y border-border bg-background py-20 md:py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 to-surface/30" />
          <GridPattern className="opacity-20" />
          
          <div className="container relative z-10 px-4 md:px-6">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
                Get Started in <span className="text-primary">Three Simple Steps</span>
              </h2>
            </div>
            <Timeline
              data={steps.map((step) => ({
                title: step.title,
                content: (
                  <Card className="bg-card/50 backdrop-blur-sm border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-muted-foreground text-base leading-relaxed">{step.description}</p>
                    </CardContent>
                  </Card>
                ),
              }))}
            />
          </div>
        </section>

        {/* Testimonials Section - Animated Testimonials */}
        <section className="relative py-20 md:py-24 bg-muted/20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
          <div className="container relative z-10 px-4 md:px-6">
            <div className="mb-12 text-center">
              <div className="inline-flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-primary" />
                <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                  What Our <span className="text-primary">Users Say</span>
                </h2>
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                Don't just take our word for it - hear from landlords and tenants who love PropTech
              </p>
            </div>
            <AnimatedTestimonials
              testimonials={[
                {
                  name: "Sarah Johnson",
                  role: "Tenant",
                  content: "PropTech has made communication with my landlord so much easier. I can submit maintenance requests and track them in real-time!",
                  icon: <Home className="h-5 w-5 text-primary" />,
                },
                {
                  name: "Michael Chen",
                  role: "Property Manager",
                  content: "Managing multiple properties has never been this streamlined. The dashboard gives me all the insights I need at a glance.",
                  icon: <Building2 className="h-5 w-5 text-primary" />,
                },
                {
                  name: "Emily Rodriguez",
                  role: "Tenant",
                  content: "The payment tracking feature is a game-changer. I always know when my rent is due and can see my payment history easily.",
                  icon: <Key className="h-5 w-5 text-primary" />,
                },
                {
                  name: "David Thompson",
                  role: "Landlord",
                  content: "The maintenance management system is incredible. I can see all requests in one place and track progress effortlessly.",
                  icon: <Building2 className="h-5 w-5 text-primary" />,
                },
                {
                  name: "Lisa Park",
                  role: "Tenant",
                  content: "Real-time messaging with my landlord has eliminated all communication delays. Everything is instant and transparent!",
                  icon: <Home className="h-5 w-5 text-primary" />,
                },
                {
                  name: "Robert Martinez",
                  role: "Property Manager",
                  content: "The analytics dashboard helps me make data-driven decisions. I can see trends and optimize my property management strategy.",
                  icon: <Building2 className="h-5 w-5 text-primary" />,
                },
              ]}
            />
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative py-20 md:py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
          <GridPattern className="opacity-20" />
          <AnimatedGradient className="opacity-50" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.15),transparent_70%)]" />
          
          <div className="container relative z-10 px-4 md:px-6">
            <div className="glass mx-auto max-w-3xl rounded-2xl border border-border/50 p-12 text-center backdrop-blur-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
              <div className="relative">
                <div className="inline-flex items-center gap-2 mb-4">
                  <Sparkles className="h-6 w-6 text-primary animate-pulse" />
                  <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                    Ready to Transform Your <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Property Management</span>?
                  </h2>
                  <Sparkles className="h-6 w-6 text-primary animate-pulse" />
                </div>
                <p className="mb-8 text-lg text-muted-foreground">
                  Join landlords and tenants who are already experiencing seamless communication and efficient maintenance management.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <Link to="/auth">
                    <Button size="lg" className="group relative overflow-hidden shadow-colored hover:shadow-glow transition-all duration-300">
                      <span className="relative z-10 flex items-center gap-2">
                        Get Started Now
                        <CheckCircle2 className="h-5 w-5" />
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Button>
                  </Link>
                  <Button size="lg" variant="outline" className="border-primary/20 hover:bg-primary/5 hover:border-primary/40 transition-all duration-300">
                    <FileText className="h-5 w-5 mr-2" />
                    View Demo
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface py-12">
        <div className="container px-4 md:px-6">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                  <span className="text-lg font-bold text-primary-foreground">PC</span>
                </div>
                <span className="text-lg font-bold tracking-tight">ProprioConnect</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Modern multi-tenant property operations for owners, property managers, and tenants.
              </p>
            </div>
            <div>
              <h3 className="mb-4 text-sm font-semibold">Product</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Features</a></li>
                <li><a href="#" className="hover:text-foreground">Pricing</a></li>
                <li><a href="#" className="hover:text-foreground">Security</a></li>
              </ul>
            </div>
            <div>
              <h3 className="mb-4 text-sm font-semibold">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">About</a></li>
                <li><a href="#" className="hover:text-foreground">Blog</a></li>
                <li><a href="#" className="hover:text-foreground">Contact</a></li>
              </ul>
            </div>
            <div>
              <h3 className="mb-4 text-sm font-semibold">Legal</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Privacy</a></li>
                <li><a href="#" className="hover:text-foreground">Terms</a></li>
                <li><a href="#" className="hover:text-foreground">Security</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 border-t border-border pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2026 ProprioConnect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
