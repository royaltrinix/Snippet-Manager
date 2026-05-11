import { useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Sparkles, Code2, GitBranch, Share2, Search, Tags, Zap } from "lucide-react"
import { useAuth } from "../context/AuthContext"

export default function LandingPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard", { replace: true })
    }
  }, [user, loading, navigate])

  if (loading || user) return null

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-primary">
              <Code2 className="h-5 w-5 sm:h-6 sm:w-6 text-primary-foreground" />
            </div>
            <span className="text-lg sm:text-xl font-bold">SnippetAI</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/login">
              <button className="px-3 sm:px-4 py-1.5 sm:py-2 text-sm rounded-md hover:bg-accent/10 transition-colors">
                Login
              </button>
            </Link>
            <Link to="/signup">
              <button className="px-3 sm:px-4 py-1.5 sm:py-2 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                <span className="hidden sm:inline">Get Started</span>
                <span className="sm:hidden">Sign Up</span>
              </button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex flex-1 flex-col items-center justify-center px-4 sm:px-6 py-12 sm:py-16 md:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-4 sm:mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm text-primary">
            <Sparkles className="h-3 w-3 sm:h-4 sm:w-4" />
            <span>AI-Powered Code Management</span>
          </div>

          <h1 className="mb-4 sm:mb-6 text-balance text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
            Save, Organize, and
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent"> Improve </span>
            Your Code Snippets
          </h1>

          <p className="mb-6 sm:mb-8 text-balance text-base sm:text-lg md:text-xl text-muted-foreground px-4">
            Never lose track of useful code again. Store your snippets with AI-powered explanations, code reviews, and
            intelligent organization.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link to="/signup" className="w-full sm:w-auto">
              <button className="flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors w-full sm:w-auto text-base">
                <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" />
                Start Free
              </button>
            </Link>
            {/* <Link to="/demo" className="w-full sm:w-auto">
              <button className="px-6 py-3 rounded-md border border-border bg-transparent hover:bg-accent/10 transition-colors w-full sm:w-auto text-base">
                View Demo
              </button>
            </Link> */}
          </div>

          <p className="mt-4 text-xs sm:text-sm text-muted-foreground">
            No credit card required. Start organizing today.
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="mx-auto mt-12 sm:mt-16 md:mt-24 grid max-w-6xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 px-4">
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">AI Explanations</h3>
            <p className="text-sm text-muted-foreground">
              Get explanations at Beginner, Interview, or Production level. Understand any code snippet instantly.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
              <Zap className="h-6 w-6 text-accent" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">AI Code Review</h3>
            <p className="text-sm text-muted-foreground">
              Automatic code reviews flag bad practices, suggest improvements, and catch security issues.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-destructive/10">
              <GitBranch className="h-6 w-6 text-destructive" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Version Control</h3>
            <p className="text-sm text-muted-foreground">
              Track changes with GitHub-style diffs. AI summarizes what changed between versions.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[oklch(0.7_0.22_45)]/10">
              <Tags className="h-6 w-6 text-[oklch(0.7_0.22_45)]" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Smart Organization</h3>
            <p className="text-sm text-muted-foreground">
              Auto-detect languages and generate tags. Search and filter with lightning speed.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[oklch(0.75_0.2_150)]/10">
              <Share2 className="h-6 w-6 text-[oklch(0.75_0.2_150)]" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Easy Sharing</h3>
            <p className="text-sm text-muted-foreground">
              Share snippets publicly with clean, read-only pages. Let others fork your code.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[oklch(0.6_0.2_200)]/10">
              <Search className="h-6 w-6 text-[oklch(0.6_0.2_200)]" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Powerful Search</h3>
            <p className="text-sm text-muted-foreground">
              Find any snippet instantly with full-text search across code, tags, and descriptions.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6 sm:py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 text-center text-xs sm:text-sm text-muted-foreground">
          © 2026 SnippetAI. Built with React and AI.
        </div>
      </footer>
    </div>
  )
}
