import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { AnimatedGradient, FloatingParticles, GridPattern, AnimatedOrbs, AnimatedBeams, ShimmerEffect } from "@/components/ui/animated-background";
import { FadeInText } from "@/components/ui/text-animations";
import { MessageSquare, Wrench, DollarSign, Shield, Bell, TrendingUp, Star } from "lucide-react";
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
        <section className="relative overflow-hidden border-b border-border py-20 md:py-32">
          {/* Animated background effects */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
          <GridPattern />
          <AnimatedOrbs />
          <AnimatedBeams />
          <AnimatedGradient />
          <FloatingParticles />
          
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
                <div className="glass rounded-lg p-4 backdrop-blur-sm">
                  <div className="text-2xl font-bold text-primary">500+</div>
                  <div className="text-sm text-muted-foreground">Properties</div>
                </div>
                <div className="glass rounded-lg p-4 backdrop-blur-sm">
                  <div className="text-2xl font-bold text-primary">98%</div>
                  <div className="text-sm text-muted-foreground">Satisfaction</div>
                </div>
                <div className="glass rounded-lg p-4 backdrop-blur-sm">
                  <div className="text-2xl font-bold text-primary">24/7</div>
                  <div className="text-sm text-muted-foreground">Support</div>
                </div>
                </div>
              </FadeInText>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="relative py-20 md:py-24 overflow-hidden">
          <GridPattern className="opacity-20" />
          <div className="container relative z-10 px-4 md:px-6">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
                Everything You Need in <span className="text-primary">One Place</span>
              </h2>
              <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                Purpose-built features to streamline property management and enhance tenant satisfaction
              </p>
            </div>
            <div className="stagger-container grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card 
                    key={feature.title} 
                    className="group relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-colored hover:border-primary/30"
                  >
                    <ShimmerEffect />
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <CardContent className="relative p-6">
                      <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3 group-hover:bg-primary/20 transition-colors duration-300 group-hover:shadow-glow">
                        <Icon className="h-6 w-6 text-primary group-hover:scale-110 transition-transform duration-300" aria-hidden="true" />
                      </div>
                      <h3 className="mb-2 text-xl font-semibold group-hover:text-primary transition-colors duration-300">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="relative border-y border-border bg-surface py-20 md:py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 to-surface" />
          <GridPattern className="opacity-30" />
          
          <div className="container relative z-10 px-4 md:px-6">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
                Get Started in <span className="text-primary">Three Simple Steps</span>
              </h2>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <div 
                  key={step.number} 
                  className="group relative text-center animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.2}s`, animationFillMode: 'both' }}
                >
                  {/* Connecting line for desktop */}
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-8 left-[calc(50%+2rem)] w-[calc(100%-4rem)] h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
                  )}
                  
                  <div className="relative mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-2xl font-bold text-primary-foreground shadow-colored group-hover:shadow-glow transition-all duration-300 group-hover:scale-110">
                    {step.number}
                  </div>
                  <h3 className="mb-2 text-xl font-semibold group-hover:text-primary transition-colors">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 md:py-24 bg-muted/30">
          <div className="container px-4 md:px-6">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
                What Our <span className="text-primary">Users Say</span>
              </h2>
              <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                Don't just take our word for it - hear from landlords and tenants who love PropTech
              </p>
            </div>
            <Carousel className="w-full max-w-5xl mx-auto">
              <CarouselContent>
                {[
                  {
                    name: "Sarah Johnson",
                    role: "Tenant",
                    content: "PropTech has made communication with my landlord so much easier. I can submit maintenance requests and track them in real-time!",
                    rating: 5,
                  },
                  {
                    name: "Michael Chen",
                    role: "Property Manager",
                    content: "Managing multiple properties has never been this streamlined. The dashboard gives me all the insights I need at a glance.",
                    rating: 5,
                  },
                  {
                    name: "Emily Rodriguez",
                    role: "Tenant",
                    content: "The payment tracking feature is a game-changer. I always know when my rent is due and can see my payment history easily.",
                    rating: 5,
                  },
                ].map((testimonial, index) => (
                  <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                    <Card className="h-full">
                      <CardContent className="p-6">
                        <div className="flex gap-1 mb-4">
                          {Array.from({ length: testimonial.rating }).map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          ))}
                        </div>
                        <p className="text-muted-foreground mb-4 italic">"{testimonial.content}"</p>
                        <div>
                          <p className="font-semibold">{testimonial.name}</p>
                          <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative py-20 md:py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
          <GridPattern className="opacity-20" />
          <AnimatedGradient className="opacity-50" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.15),transparent_70%)]" />
          
          <div className="container relative z-10 px-4 md:px-6">
            <div className="glass mx-auto max-w-3xl rounded-2xl border border-border/50 p-12 text-center backdrop-blur-sm">
              <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
                Ready to Transform Your <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Property Management</span>?
              </h2>
              <p className="mb-8 text-lg text-muted-foreground">
                Join landlords and tenants who are already experiencing seamless communication and efficient maintenance management.
              </p>
              <Link to="/auth">
                <Button size="lg" className="group relative overflow-hidden shadow-colored hover:shadow-glow transition-all duration-300">
                  <span className="relative z-10">Get Started Now</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>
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
