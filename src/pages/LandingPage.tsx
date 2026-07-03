"use client";

import { useState } from "react";
import {
  Activity,
  Brain,
  Clock,
  Shield,
  FileText,
  Users,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Menu,
  X
} from "lucide-react";
import LoginModal from "../components/LoginModal";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const features = [
    {
      icon: <Brain className="w-5 h-5 text-blue-500" />,
      title: "AI-Driven Diagnostics",
      description: "Get high-accuracy symptom assessments and preliminary medical insights instantly using advanced medical language models."
    },
    {
      icon: <Clock className="w-5 h-5 text-emerald-500" />,
      title: "24/7 Virtual Assistant",
      description: "Always available to answer medical queries, health advice, and wellness tips, day or night, without wait times."
    },
    {
      icon: <Shield className="w-5 h-5 text-indigo-500" />,
      title: "Secure Health Records",
      description: "Keep your medical logs and symptom history safe with industry-grade, HIPAA-compliant encryption protocols."
    },
    {
      icon: <FileText className="w-5 h-5 text-purple-500" />,
      title: "Interactive Reports",
      description: "Export clean, professional summaries of your symptom timeline to share with your family physician easily."
    },
    {
      icon: <Activity className="w-5 h-5 text-rose-500" />,
      title: "Vitals & Trend Analytics",
      description: "Visualize patterns in your health metrics, blood pressure, or pain levels over time with simple, elegant charts."
    },
    {
      icon: <Users className="w-5 h-5 text-amber-500" />,
      title: "Seamless Doctor Bridge",
      description: "Easily transition your AI consultation data directly to certified healthcare providers for formal diagnosis."
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden">

      {/* Subtle background gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-500/2 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-[30%] right-1/4 w-[400px] h-[400px] bg-indigo-500/2 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Navigation */}
      <nav className="border-b border-border bg-background sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Activity className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-foreground">
              MediMind AI
            </span>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-7">
            <a href="#features" className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">How It Works</a>
            <a href="#" className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors" onClick={(e) => e.preventDefault()}>Pricing</a>
          </div>

          <div className="hidden md:flex items-center gap-2.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsLoginModalOpen(true)}
              className="text-xs font-semibold hover:bg-muted cursor-pointer"
            >
              Sign In
            </Button>
            <Button
              size="sm"
              onClick={() => setIsLoginModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm cursor-pointer"
            >
              Get Started
            </Button>
          </div>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-1.5 rounded-lg border border-border hover:bg-muted text-foreground cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Mobile menu panel */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background px-4 py-4 space-y-3">
            <a
              href="#features"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-2.5 py-1.5 rounded text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-2.5 py-1.5 rounded text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
            >
              How It Works
            </a>
            <div className="pt-2 flex flex-col gap-2">
              <Button
                variant="outline"
                className="w-full justify-center text-xs cursor-pointer"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsLoginModalOpen(true);
                }}
              >
                Sign In
              </Button>
              <Button
                className="w-full justify-center bg-blue-600 hover:bg-blue-700 text-white text-xs cursor-pointer"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsLoginModalOpen(true);
                }}
              >
                Get Started
              </Button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

          {/* Left Content */}
          <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left">
            <div className="inline-flex self-center lg:self-start items-center gap-1.5 bg-blue-950 border border-blue-800 text-blue-400 px-3.5 py-1.5 rounded-full text-[11px] font-semibold mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              AI Healthcare Assistant
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-5 leading-tight tracking-tight">
              Your Personal Medical Bot,{" "}
              <span className="text-blue-500 font-semibold">
                Always Online
              </span>
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground mb-8 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Get immediate medical guidance, expert symptom evaluations, and health guidance powered by medical-tuned AI. Available 24/7 to safeguard your wellbeing.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Button
                size="lg"
                onClick={() => setIsLoginModalOpen(true)}
                className="h-10 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-colors gap-1.5 cursor-pointer text-sm font-semibold group"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => {
                  const el = document.getElementById("features");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="h-10 px-6 border-border hover:bg-zinc-900 rounded-lg text-sm font-semibold transition-colors cursor-pointer"
              >
                Explore Features
              </Button>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 justify-center lg:justify-start items-center text-xs text-zinc-500">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>No Credit Card Required</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>HIPAA Compliant UI</span>
              </div>
            </div>
          </div>

          {/* Right Visual Mock Device (Solid, no glassmorphism) */}
          <div className="lg:col-span-5 relative w-full max-w-md mx-auto lg:max-w-none">

            {/* Phone/Device mockup containing mock chat */}
            <div className="bg-card border border-border rounded-xl p-5 shadow-xl relative">
              <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">MediMind Chat Session</span>
                </div>
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
                </div>
              </div>

              <div className="space-y-3 min-h-[200px] flex flex-col justify-end text-xs">

                {/* User Message */}
                <div className="self-end max-w-[85%] bg-blue-600 text-white rounded-lg rounded-tr-none p-3 shadow-sm">
                  <p className="font-semibold text-[9px] opacity-75 mb-0.5">You</p>
                  <p className="leading-normal">I have had a throbbing headache behind my eyes for 2 days. What should I check?</p>
                </div>

                {/* Bot Message */}
                <div className="self-start max-w-[85%] bg-zinc-900 border border-border rounded-lg rounded-tl-none p-3">
                  <p className="font-semibold text-blue-500 text-[9px] uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Activity className="w-2.5 h-2.5" /> MediMind Bot
                  </p>
                  <p className="leading-normal text-zinc-300">
                    A headache behind the eyes could be related to eye strain, sinus pressure, or a tension headache. Let's narrow it down:
                  </p>
                  <ul className="list-disc pl-4 mt-2 space-y-1 text-zinc-400">
                    <li>Do you have nasal congestion?</li>
                    <li>Are you experiencing light sensitivity?</li>
                  </ul>
                </div>
              </div>

              {/* Mock Chat Input */}
              <div className="mt-4 pt-3 border-t border-border flex items-center gap-2">
                <div className="flex-1 bg-zinc-900 rounded-lg px-3 py-2 text-[11px] text-zinc-500 border border-border">
                  Type your reply...
                </div>
                <Button size="icon-sm" className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg shrink-0 cursor-pointer">
                  <ArrowRight className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-zinc-950 border-t border-b border-border py-16 md:py-24 scroll-mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3 tracking-tight">
              Clinical Quality Features
            </h2>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto">
              Empowering your wellness strategy with tools engineered to analyze, track, and secure your personal health metrics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="group p-5.5 bg-card hover:bg-zinc-900 border border-border rounded-xl shadow-sm transition-colors duration-200 relative"
              >
                <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-border flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-sm font-bold text-foreground mb-1.5 group-hover:text-blue-500 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 scroll-mt-12">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3 tracking-tight">
            How It Works
          </h2>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            Get comprehensive diagnostic assistant support in three straightforward steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {[
            {
              number: "01",
              title: "Create Account",
              description:
                "Complete a quick secure profile log to customize your diagnostic checks.",
            },
            {
              number: "02",
              title: "Describe Symptoms",
              description:
                "Chat freely about pain level, onset times, and queries in natural language.",
            },
            {
              number: "03",
              title: "Review Advice",
              description:
                "Access instant, personalized reports and proceed to live healthcare checkouts.",
            },
          ].map((step, index) => (
            <div key={index} className="relative group">
              <div className="bg-card border border-border rounded-xl p-6 transition-colors duration-200 text-center relative h-full flex flex-col justify-between">
                <div>
                  <div className="text-3xl font-bold text-blue-500/20 group-hover:text-blue-500/40 transition-colors duration-200 mb-3">
                    {step.number}
                  </div>
                  <h3 className="text-sm font-bold text-foreground mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </div>
              {index < 2 && (
                <div className="hidden md:flex absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 bg-zinc-900 border border-border text-muted-foreground rounded-full items-center justify-center font-bold z-10">
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-24">
        <div className="relative rounded-2xl overflow-hidden bg-linear-to-r from-blue-600 to-indigo-700 text-white p-8 md:p-12 shadow-xl">

          <div className="relative max-w-2xl mx-auto text-center flex flex-col items-center">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 tracking-tight">
              Ready to Upgrade Your Healthcare Assistance?
            </h2>
            <p className="text-sm text-blue-100 mb-6 max-w-md leading-relaxed">
              Join thousands of users who consult MediMind AI daily for reliable, secure, and rapid medical advice.
            </p>
            <Button
              size="lg"
              onClick={() => setIsLoginModalOpen(true)}
              className="h-10 px-6 bg-white hover:bg-zinc-100 text-blue-600 font-semibold rounded-lg shadow-sm transition-colors cursor-pointer text-sm"
            >
              Start Consultation Free
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-zinc-950 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6.5 h-6.5 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Activity className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-foreground text-sm tracking-tight">MediMind AI</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-xs">
                Empowering individuals to take control of their health through conversational, medically-tuned intelligence.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground text-xs mb-3">Product</h4>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                <li>
                  <a href="#features" className="hover:text-blue-500 transition-colors">Features</a>
                </li>
                <li>
                  <a href="#" className="hover:text-blue-500 transition-colors" onClick={(e) => e.preventDefault()}>Pricing</a>
                </li>
                <li>
                  <a href="#" className="hover:text-blue-500 transition-colors" onClick={(e) => e.preventDefault()}>Release Notes</a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground text-xs mb-3">Company</h4>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-blue-500 transition-colors" onClick={(e) => e.preventDefault()}>About Us</a>
                </li>
                <li>
                  <a href="#" className="hover:text-blue-500 transition-colors" onClick={(e) => e.preventDefault()}>Security</a>
                </li>
                <li>
                  <a href="#" className="hover:text-blue-500 transition-colors" onClick={(e) => e.preventDefault()}>Careers</a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground text-xs mb-3">Legal</h4>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-blue-500 transition-colors" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
                </li>
                <li>
                  <a href="#" className="hover:text-blue-500 transition-colors" onClick={(e) => e.preventDefault()}>Terms of Service</a>
                </li>
                <li>
                  <a href="#" className="hover:text-blue-500 transition-colors" onClick={(e) => e.preventDefault()}>Support Contacts</a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border/60 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-[11px] text-muted-foreground">
            <p>&copy; 2026 MediMind AI. All rights reserved.</p>
            <p className="max-w-md leading-normal md:text-right opacity-80">
              Disclaimer: MediMind AI is an information-only diagnostic assistance tool. It does not provide formal diagnosis or medical advice. Always consult a physician for urgent symptoms.
            </p>
          </div>
        </div>
      </footer>

      {/* Login Modal Overlay */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
    </div>
  );
}


