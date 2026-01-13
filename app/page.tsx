import type React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Shield, Video, MessageSquare, AlertTriangle, CheckCircle, Lock } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg">SecureCall</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">
                Log in
              </Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button size="sm">Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="py-20 md:py-32">
          <div className="container mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Shield className="w-4 h-4" />
              AI-Powered Safety
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-balance max-w-4xl mx-auto mb-6">
              Video calls with built-in
              <span className="text-primary"> content moderation</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 text-pretty">
              Real-time AI monitoring ensures professional, respectful conversations. Our system detects and flags
              harmful speech while keeping your calls private and secure.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/sign-up">
                <Button size="lg" className="w-full sm:w-auto">
                  Start Free
                </Button>
              </Link>
              <Link href="#features">
                <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                  Learn More
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 bg-muted/50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Built for trust & safety</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Every feature designed to create a secure communication environment
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              <FeatureCard
                icon={<Video className="w-6 h-6" />}
                title="Crystal Clear Video"
                description="High-quality 1-on-1 video calls with low latency using WebRTC technology."
              />
              <FeatureCard
                icon={<MessageSquare className="w-6 h-6" />}
                title="Live Transcription"
                description="Real-time speech-to-text transcription for accessibility and transparency."
              />
              <FeatureCard
                icon={<Shield className="w-6 h-6" />}
                title="AI Moderation"
                description="Intelligent content analysis detects harmful speech patterns instantly."
              />
              <FeatureCard
                icon={<AlertTriangle className="w-6 h-6" />}
                title="Progressive Warnings"
                description="Graduated response system with warnings before any call termination."
              />
              <FeatureCard
                icon={<Lock className="w-6 h-6" />}
                title="End-to-End Privacy"
                description="Your video content stays private. Only transcripts are analyzed."
              />
              <FeatureCard
                icon={<CheckCircle className="w-6 h-6" />}
                title="Compliance Ready"
                description="Built for organizations that require content monitoring capabilities."
              />
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">How moderation works</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                A transparent, fair system that protects without overreaching
              </p>
            </div>
            <div className="max-w-3xl mx-auto space-y-6">
              <StepCard
                step={1}
                title="First Violation"
                description="A soft warning banner appears. The conversation continues normally."
                severity="low"
              />
              <StepCard
                step={2}
                title="Second Violation"
                description="A stronger warning with temporary audio mute to allow reflection."
                severity="medium"
              />
              <StepCard
                step={3}
                title="Third Violation"
                description="The call is automatically ended to protect all participants."
                severity="high"
              />
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready for safer conversations?</h2>
            <p className="text-primary-foreground/80 max-w-xl mx-auto mb-8">
              Join organizations that prioritize safety without sacrificing communication quality.
            </p>
            <Link href="/auth/sign-up">
              <Button size="lg" variant="secondary">
                Create Free Account
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-sm text-muted-foreground">SecureCall</span>
          </div>
          <p className="text-sm text-muted-foreground">Built with trust and safety in mind.</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-colors">
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-lg mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  )
}

function StepCard({
  step,
  title,
  description,
  severity,
}: {
  step: number
  title: string
  description: string
  severity: "low" | "medium" | "high"
}) {
  const severityStyles = {
    low: "border-warning/50 bg-warning/5",
    medium: "border-orange-500/50 bg-orange-500/5",
    high: "border-destructive/50 bg-destructive/5",
  }

  return (
    <div className={`p-6 rounded-xl border-2 ${severityStyles[severity]} flex items-start gap-4`}>
      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-lg shrink-0">
        {step}
      </div>
      <div>
        <h3 className="font-semibold text-lg mb-1">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
