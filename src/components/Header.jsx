import { Link } from "react-router-dom"
import { Code2, Search, Plus, LogOut, Menu } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"

export default function Header({ onAddSnippet, onMenuToggle }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <header className="flex items-center justify-between border-b border-border bg-card/50 backdrop-blur-sm px-4 sm:px-6 py-3 sm:py-4">
      <div className="flex items-center gap-2">
        <button
          onClick={onMenuToggle}
          className="md:hidden p-2 hover:bg-accent/10 rounded-md transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-primary">
            <Code2 className="h-5 w-5 sm:h-6 sm:w-6 text-primary-foreground" />
          </div>
          <span className="text-lg sm:text-xl font-bold">SnippetAI</span>
        </Link>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link to="/search">
          <button className="p-2 hover:bg-accent/10 rounded-md transition-colors">
            <Search className="h-5 w-5" />
          </button>
        </Link>

        {onAddSnippet && (
          <button
            onClick={onAddSnippet}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New Snippet</span>
          </button>
        )}

        <div className="flex items-center gap-2 text-sm border-l border-border pl-2 sm:pl-3 ml-1 sm:ml-3">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
            {user?.email?.[0].toUpperCase()}
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 p-2 hover:bg-accent/10 rounded-md transition-colors"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  )
}