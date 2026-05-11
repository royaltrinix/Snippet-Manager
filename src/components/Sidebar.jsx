import { useState, useEffect, useCallback } from "react"
import { Link, useLocation } from "react-router-dom"
import { LayoutDashboard, Code2, Sparkles, GitBranch, Share2, Star } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { getSnippets } from "../services/snippetService"

export default function Sidebar({ refreshTrigger, isOpen, onClose }) {
  const location = useLocation()
  const { user } = useAuth()
  const [snippets, setSnippets] = useState([])

  const fetchSnippets = useCallback(async () => {
    if (!user?.id) return
    try {
      const data = await getSnippets(user.id)
      setSnippets(data || [])
    } catch (error) {
      console.error("Error fetching sidebar data:", error)
    }
  }, [user])

  useEffect(() => {
    fetchSnippets()
  }, [fetchSnippets, refreshTrigger])

  const total = snippets.length
  const favouriteCount = snippets.filter(s => s.is_favourite).length
  const sharedCount = snippets.filter(s => s.is_public).length

  const categories = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, count: total },
    { name: "All Snippets", path: "/snippets", icon: Code2, count: total },
    { name: "AI Enhanced", path: "/ai-enhanced", icon: Sparkles, count: total },
    { name: "Version History", path: "/versions", icon: GitBranch, count: total },
    { name: "Shared", path: "/shared", icon: Share2, count: sharedCount },
    { name: "Favorites", path: "/favourites", icon: Star, count: favouriteCount },
  ]

  // Build tag counts from real snippet data
  const tagMap = {}
  for (const snippet of snippets) {
    for (const tag of (snippet.tags || [])) {
      const normalized = tag.toLowerCase()
      if (normalized) tagMap[normalized] = (tagMap[normalized] || 0) + 1
    }
  }
  const tags = Object.entries(tagMap).sort((a, b) => b[1] - a[1])

  const tagColors = [
    { bg: 'rgba(96, 165, 250, 0.15)', text: 'rgb(59, 130, 246)', border: 'rgba(96, 165, 250, 0.3)' },
    { bg: 'rgba(167, 139, 250, 0.15)', text: 'rgb(139, 92, 246)', border: 'rgba(167, 139, 250, 0.3)' },
    { bg: 'rgba(52, 211, 153, 0.15)', text: 'rgb(16, 185, 129)', border: 'rgba(52, 211, 153, 0.3)' },
    { bg: 'rgba(251, 146, 60, 0.15)', text: 'rgb(249, 115, 22)', border: 'rgba(251, 146, 60, 0.3)' },
    { bg: 'rgba(244, 114, 182, 0.15)', text: 'rgb(236, 72, 153)', border: 'rgba(244, 114, 182, 0.3)' },
    { bg: 'rgba(248, 113, 113, 0.15)', text: 'rgb(239, 68, 68)', border: 'rgba(248, 113, 113, 0.3)' },
    { bg: 'rgba(14, 165, 233, 0.15)', text: 'rgb(6, 182, 212)', border: 'rgba(14, 165, 233, 0.3)' },
    { bg: 'rgba(163, 230, 53, 0.15)', text: 'rgb(132, 204, 22)', border: 'rgba(163, 230, 53, 0.3)' },
  ]

  const getTagColor = (index) => tagColors[index % tagColors.length]

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 border-r border-border bg-sidebar transition-transform duration-300
        md:relative md:translate-x-0 md:z-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
      <div className="flex h-full flex-col">
        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-6">
            <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/60">
              Categories
            </h3>
            <nav className="space-y-1">
              {categories.map((category) => {
                const Icon = category.icon
                const isActive = location.pathname === category.path
                return (
                  <Link
                    key={category.path}
                    to={category.path}
                    onClick={onClose}
                    className={`flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                        : "hover:bg-sidebar-accent text-sidebar-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5" />
                      <span>{category.name}</span>
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        isActive ? "bg-sidebar-primary-foreground/20" : "bg-sidebar-accent"
                      }`}
                    >
                      {category.count}
                    </span>
                  </Link>
                )
              })}
            </nav>
          </div>

          <div>
            <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/60">
              Tags
            </h3>
            <div className="flex flex-wrap gap-2 px-3">
              {tags.length === 0 ? (
                <p className="text-xs text-sidebar-foreground/40 px-0">No tags yet</p>
              ) : (
                tags.map(([tag, count], index) => {
                  const color = getTagColor(index)
                  return (
                    <button
                      key={tag}
                      style={{
                        backgroundColor: color.bg,
                        color: color.text,
                        border: `1px solid ${color.border}`
                      }}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium hover:opacity-80 transition-all cursor-pointer shadow-sm hover:shadow"
                    >
                      <span>{tag}</span>
                      <span
                        style={{ backgroundColor: color.border }}
                        className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none"
                      >
                        {count}
                      </span>
                    </button>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>
      </aside>
    </>
  )
}
