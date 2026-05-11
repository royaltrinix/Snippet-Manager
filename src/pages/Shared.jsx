import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { Code2, Clock, Globe, Lock, Star, GitBranch } from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { getSnippets, updateSnippet } from "../services/snippetService";

const Shared = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { refreshTrigger } = useOutletContext();
  const [sharedSnippets, setSharedSnippets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSharedSnippets = useCallback(async () => {
    if (!user?.id) return;
    try {
      const data = await getSnippets(user.id);
      const shared = data.filter((snippet) => snippet.is_public);
      setSharedSnippets(shared);
    } catch (error) {
      console.error("Error fetching shared snippets:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchSharedSnippets();
  }, [fetchSharedSnippets, refreshTrigger]);

  const toggleFavorite = async (e, snippetId, currentStatus) => {
    e.stopPropagation();
    try {
      await updateSnippet(snippetId, { is_favourite: !currentStatus });
      await fetchSharedSnippets();
    } catch (error) {
      console.error("Error toggling favourite:", error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} mins ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays === 1) return "1 day ago";
    return `${diffDays} days ago`;
  };

  const getCodePreview = (code) => {
    const lines = code.split("\n").slice(0, 3);
    return lines.join("\n");
  };
  return (
    <>
      <div className="mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold mb-2">Shared Snippets</h2>
        <p className="text-sm sm:text-base text-muted-foreground">These are snippets you have shared publicly.</p>
      </div>

        <p className="text-sm text-muted-foreground mb-4">
          {sharedSnippets.length} {sharedSnippets.length === 1 ? "snippet" : "snippets"} shared
        </p>
        {loading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : sharedSnippets.length === 0 ? (
          <p className="text-muted-foreground">You have no shared snippets.</p>
        ) : (
                    <div className="grid grid-cols-1 gap-4">
            {sharedSnippets.map((snippet) => (
              <div
                key={snippet.id}
                className="group text-left rounded-lg border border-border bg-card p-4 transition-all hover:shadow-md hover:border-primary/50 cursor-pointer"
                onClick={() => navigate(`/snippet/${snippet.id}`)}
              >
                {/* Header */}
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
                      <Code2 className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-sm sm:text-base truncate">
                        {snippet.title}
                      </h3>
                      <p className="text-xs text-muted-foreground capitalize">
                        {snippet.language}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {snippet.is_public ? (
                      <Globe className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    )}
                    <button
                      onClick={(e) =>
                        toggleFavorite(e, snippet.id, snippet.is_favourite)
                      }
                      className="hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          snippet.is_favourite
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Code Preview */}
                <div className="mb-3 rounded-md bg-muted p-3 border border-border">
                  <pre className="text-xs font-mono text-foreground/80 overflow-hidden">
                    {getCodePreview(snippet.code)}
                    {snippet.code.split("\n").length > 3 && "..."}
                  </pre>
                </div>

                {/* Tags */}
                {snippet.tags && snippet.tags.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {snippet.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                    {snippet.tags.length > 3 && (
                      <span className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                        +{snippet.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <span>{snippet.code.split("\n").length} lines</span>
                    <div className="flex items-center gap-1">
                      <GitBranch className="h-3 w-3" />
                      <span>v{snippet.version || 1}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{formatDate(snippet.created_at)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
    </>
  )
};

export default Shared;
