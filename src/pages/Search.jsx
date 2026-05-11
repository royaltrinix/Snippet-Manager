import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getSnippets } from "../services/snippetService";
import { searchSnippets } from "../services/aiService";
import { Search, Sparkles, Code2, Clock, Globe, Lock, ArrowRight } from "lucide-react";

export default function SearchPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null); // null = not searched yet
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      // Fetch all snippets with compact metadata only
      const allSnippets = await getSnippets(user.id);
      const compact = allSnippets.map((s) => ({
        id: s.id,
        title: s.title,
        description: s.description || "",
        language: s.language,
        tags: s.tags || [],
      }));

      // Ask AI to rank
      const ranked = await searchSnippets(query.trim(), compact);

      // Enrich with full snippet data for display
      const snippetMap = Object.fromEntries(allSnippets.map((s) => [s.id, s]));
      const enriched = ranked
        .filter((r) => snippetMap[r.id])
        .map((r) => ({ ...snippetMap[r.id], reason: r.reason }));

      setResults(enriched);
    } catch (err) {
      console.error("Search error:", err);
      setError("Search failed. Make sure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / 86400000);
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold">AI Search</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Describe what you're looking for in plain language, the AI will find your best matching snippets.
        </p>
      </div>

      {/* Search form */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='e.g. "that hook I wrote to debounce API calls" or "python script for parsing CSV files"'
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="flex items-center gap-2 px-5 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <div className="h-4 w-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Search</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Loading state */}
      {loading && (
        <div className="text-center py-12">
          <div className="inline-flex items-center gap-3 text-muted-foreground">
            <div className="h-5 w-5 rounded-full border-2 border-border border-t-primary animate-spin" />
            <span>AI is reading through your snippets...</span>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* No results */}
      {!loading && results !== null && results.length === 0 && (
        <div className="text-center py-12">
          <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="font-medium mb-1">No matching snippets found</p>
          <p className="text-sm text-muted-foreground">Try describing it differently or with different keywords.</p>
        </div>
      )}

      {/* Results */}
      {!loading && results !== null && results.length > 0 && (
        <div>
          <p className="text-sm text-muted-foreground mb-4">
            Top {results.length} match{results.length !== 1 ? "es" : ""} for &ldquo;{query}&rdquo;
          </p>
          <div className="space-y-3">
            {results.map((snippet, index) => (
              <div
                key={snippet.id}
                onClick={() => navigate(`/snippet/${snippet.id}`)}
                className="group rounded-lg border border-border bg-card p-4 cursor-pointer hover:border-primary/50 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Rank badge */}
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold flex-shrink-0">
                      {index + 1}
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
                        <Code2 className="h-4 w-4 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold truncate">{snippet.title}</h3>
                        <p className="text-xs text-muted-foreground capitalize">{snippet.language}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {snippet.is_public ? (
                      <Globe className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    )}
                    <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>

                {/* AI match reason */}
                <div className="flex items-start gap-2 mb-3 rounded-md bg-primary/5 border border-primary/10 px-3 py-2">
                  <Sparkles className="h-3.5 w-3.5 text-primary flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-primary/80">{snippet.reason}</p>
                </div>

                {/* Description */}
                {snippet.description && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {snippet.description}
                  </p>
                )}

                {/* Tags + date */}
                <div className="flex items-center justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    {(snippet.tags || []).slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                    {(snippet.tags || []).length > 4 && (
                      <span className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                        +{snippet.tags.length - 4}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
                    <Clock className="h-3 w-3" />
                    <span>{formatDate(snippet.created_at)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Initial state hint */}
      {!loading && results === null && (
        <div className="text-center py-16 text-muted-foreground">
          <Search className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-sm">Start typing to search your snippets using AI</p>
          <p className="text-xs mt-1 opacity-60">Works even with vague or partial descriptions</p>
        </div>
      )}
    </>
  );
}
