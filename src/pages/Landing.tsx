import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Wrench, DollarSign, Shield, Bell, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

export default function Landing() {
  const features = [
    {
      icon: MessageSquare,
      title: "Real-Time Chat",
      description: "Instant communication between landlords and tenants with message history and notifications.",
    },
    {
      icon: Wrench,
      title: "Maintenance Tracking",
      description: "Submit, track, and resolve maintenance requests efficiently with photo uploads and status updates.",
    },
    {
      icon: DollarSign,
      title: "Payment Management",
      description: "Transparent payment tracking with history, due dates, and automated reminders.",
    },
    {
      icon: Shield,
      title: "Secure & Reliable",
      description: "Enterprise-grade security with role-based access control and data encryption.",
    },
    {
      icon: Bell,
      title: "Smart Notifications",
      description: "Stay informed with real-time alerts for messages, maintenance, and payment updates.",
    },
    {
      icon: TrendingUp,
      title: "Property Analytics",
      description: "Comprehensive dashboard with insights into maintenance, payments, and tenant satisfaction.",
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
              <span className="text-lg font-bold text-primary-foreground">PT</span>
            </div>
            <span className="text-lg font-semibold">PropTech</span>
          </Link>
          <nav className="flex items-center gap-4">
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
        <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-surface to-background py-20 md:py-32">
          <div className="container px-4 md:px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
                Simplify Landlord-Tenant Communication
              </h1>
              <p className="mb-8 text-lg text-muted-foreground md:text-xl">
                Real-time chat, maintenance requests, and payment visibility — all in one streamlined platform designed for modern property management.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                <Link to="/auth">
                  <Button size="lg" className="w-full sm:w-auto">
                    Sign Up Free
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Request Demo
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-20 md:py-24">
          <div className="container px-4 md:px-6">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
                Everything You Need in One Place
              </h2>
              <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                Purpose-built features to streamline property management and enhance tenant satisfaction
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card key={feature.title} className="shadow-card transition-all hover:shadow-elevated">
                    <CardContent className="p-6">
                      <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3">
                        <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                      </div>
                      <h3 className="mb-2 text-xl font-semibold">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="border-y border-border bg-surface py-20 md:py-24">
          <div className="container px-4 md:px-6">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
                Get Started in Three Simple Steps
              </h2>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {steps.map((step) => (
                <div key={step.number} className="text-center">
                  <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
                    {step.number}
                  </div>
                  <h3 className="mb-2 text-xl font-semibold">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 md:py-24">
          <div className="container px-4 md:px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
                Ready to Transform Your Property Management?
              </h2>
              <p className="mb-8 text-lg text-muted-foreground">
                Join landlords and tenants who are already experiencing seamless communication and efficient maintenance management.
              </p>
              <Link to="/auth">
                <Button size="lg">Get Started Now</Button>
              </Link>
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
                  <span className="text-lg font-bold text-primary-foreground">PT</span>
                </div>
                <span className="text-lg font-semibold">PropTech</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Modern property management for landlords and tenants.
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
            <p>&copy; 2025 PropTech. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
