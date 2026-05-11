import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  getAllVersionsForUser,
  saveSnippetVersion,
  updateSnippet,
} from "../services/snippetService";
import { GitBranch, ChevronDown, ChevronRight, Code2, ExternalLink } from "lucide-react";

export default function VersionHistory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { refreshTrigger } = useOutletContext();
  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedSnippet, setExpandedSnippet] = useState(null);
  const [viewingVersion, setViewingVersion] = useState(null);

  const fetchData = useCallback(async () => {
    if (!user?.id) return;
    try {
      const data = await getAllVersionsForUser(user.id);
      setSnippets(data);
    } catch (error) {
      console.error("Error fetching version history:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshTrigger]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return diffMins <= 1 ? "Just now" : `${diffMins} mins ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const handleRestoreVersion = async (snippet, versionRecord) => {
    if (!window.confirm(`Restore "${snippet.title}" to v${versionRecord.version_number}?`)) return;
    try {
      const currentVersionNum = snippet.pastVersions.length + 1;
      await saveSnippetVersion(snippet.id, currentVersionNum, snippet.code);
      await updateSnippet(snippet.id, { code: versionRecord.code });
      setViewingVersion(null);
      await fetchData();
    } catch (error) {
      console.error("Error restoring version:", error);
      alert("Failed to restore version");
    }
  };

  const toggleExpand = (snippetId) => {
    setExpandedSnippet(expandedSnippet === snippetId ? null : snippetId);
    setViewingVersion(null);
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Version History</h1>
        <p className="text-sm text-muted-foreground">
          Per-snippet edit history — view old code or restore a previous version
        </p>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : snippets.length === 0 ? (
        <div className="text-center py-12">
          <GitBranch className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No snippets yet. Create your first one!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {snippets.map((snippet) => {
            const isExpanded = expandedSnippet === snippet.id;
            const versionCount = snippet.pastVersions.length;

            return (
              <div
                key={snippet.id}
                className="rounded-lg border border-border bg-card overflow-hidden"
              >
                {/* Snippet header row */}
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-accent/5 transition-colors"
                  onClick={() => toggleExpand(snippet.id)}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
                      <Code2 className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">{snippet.title}</h3>
                      <p className="text-xs text-muted-foreground capitalize">
                        {snippet.language} · {versionCount + 1} version{versionCount + 1 !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      v{snippet.pastVersions.length + 1} current
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/snippet/${snippet.id}`);
                      }}
                      className="p-1 hover:bg-accent/10 rounded transition-colors text-muted-foreground"
                      title="Open snippet"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </button>
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>

                {/* Expanded version tree */}
                {isExpanded && (
                  <div className="border-t border-border divide-y divide-border">
                    {/* Current version */}
                    <div className="flex items-center justify-between px-4 py-3 bg-primary/5">
                      <div className="flex items-center gap-3">
                        <div className="relative flex h-6 w-6 items-center justify-center">
                          <div className="h-2 w-2 rounded-full bg-primary" />
                        </div>
                        <div>
                          <span className="text-sm font-medium">
                            v{snippet.pastVersions.length + 1}
                          </span>
                          <span className="ml-2 text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                            current
                          </span>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(snippet.created_at)}
                      </span>
                    </div>

                    {/* Past versions */}
                    {snippet.pastVersions.length > 0 ? (
                      snippet.pastVersions.map((v) => {
                        const vKey = `${snippet.id}-${v.id}`;
                        const isViewing = viewingVersion === vKey;
                        return (
                          <div key={v.id}>
                            <div className="flex items-center justify-between px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="flex h-6 w-6 items-center justify-center">
                                  <div className="h-2 w-2 rounded-full bg-border" />
                                </div>
                                <div>
                                  <span className="text-sm text-muted-foreground font-medium">
                                    v{v.version_number}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-xs text-muted-foreground">
                                  {formatDate(v.created_at)}
                                </span>
                                <button
                                  onClick={() =>
                                    setViewingVersion(isViewing ? null : vKey)
                                  }
                                  className="px-2.5 py-1 text-xs rounded-md border border-border hover:bg-accent/10 transition-colors cursor-pointer"
                                >
                                  {isViewing ? "Hide" : "View Code"}
                                </button>
                                <button
                                  onClick={() => handleRestoreVersion(snippet, v)}
                                  className="px-2.5 py-1 text-xs rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors cursor-pointer"
                                >
                                  Restore
                                </button>
                              </div>
                            </div>
                            {isViewing && (
                              <div className="px-4 pb-3">
                                <div className="rounded-lg border border-border bg-muted overflow-hidden">
                                  <pre className="p-3 overflow-x-auto text-xs font-mono max-h-64">
                                    <code>{v.code}</code>
                                  </pre>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="px-4 py-3 text-sm text-muted-foreground">
                        No edit history yet — edits will appear here automatically.
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
