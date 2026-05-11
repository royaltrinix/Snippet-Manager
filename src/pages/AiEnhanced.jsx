import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useOutletContext } from "react-router-dom";
import { getAIInsightsForUser } from "../services/snippetService";
import { Sparkles, Code2, Clock, BookOpen, Star, Zap, ChevronDown, ChevronUp } from "lucide-react";

const insightTypeLabels = {
  explain_beginner: { label: "Explain — Beginner", icon: BookOpen },
  explain_interview: { label: "Explain — Interview", icon: BookOpen },
  explain_production: { label: "Explain — Production", icon: BookOpen },
  review: { label: "Code Review", icon: Star },
  examples: { label: "Generated Examples", icon: Zap },
};

function InsightRow({ insight }) {
  const typeInfo = insightTypeLabels[insight.insight_type] || {
    label: insight.insight_type,
    icon: Sparkles,
  };
  const Icon = typeInfo.icon;

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">{typeInfo.label}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>{formatDate(insight.created_at)}</span>
        </div>
      </div>
      <p className="text-sm text-muted-foreground line-clamp-2">
        {insight.content}
      </p>
    </div>
  );
}

export default function AiEnhanced() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { refreshTrigger } = useOutletContext();
  const [groupedInsights, setGroupedInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});

  const fetchInsights = useCallback(async () => {
    if (!user?.id) return;
    try {
      const insights = await getAIInsightsForUser(user.id);

      const grouped = {};
      for (const insight of insights) {
        const snippetId = insight.snippet_id;
        if (!grouped[snippetId]) {
          grouped[snippetId] = { snippet: insight.snippet, insights: [] };
        }
        grouped[snippetId].insights.push(insight);
      }

      setGroupedInsights(Object.values(grouped));
    } catch (error) {
      console.error("Error fetching AI insights:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights, refreshTrigger]);

  const toggleExpanded = (snippetId) => {
    setExpanded((prev) => ({ ...prev, [snippetId]: !prev[snippetId] }));
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">AI Enhanced</h1>
        <p className="text-sm text-muted-foreground">
          AI analysis results across your snippets
        </p>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : groupedInsights.length === 0 ? (
        <div className="text-center py-12">
          <Sparkles className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            No AI analysis yet. Open a snippet and use Explain, Review, or
            Examples!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {groupedInsights.length}{" "}
            {groupedInsights.length === 1 ? "snippet" : "snippets"} with AI
            analysis
          </p>

          {groupedInsights.map(({ snippet, insights }) => {
            const latest = insights[0];
            const rest = insights.slice(1);
            const isExpanded = expanded[snippet?.id];

            return (
              <div
                key={snippet?.id}
                className="rounded-lg border border-border bg-card overflow-hidden"
              >
                {/* Snippet header */}
                <div
                  className="flex items-center gap-3 p-4 border-b border-border cursor-pointer hover:bg-accent/5 transition-colors"
                  onClick={() => navigate(`/snippet/${snippet?.id}`)}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
                    <Code2 className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{snippet?.title}</h3>
                    <p className="text-xs text-muted-foreground capitalize">
                      {snippet?.language}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {insights.length}{" "}
                    {insights.length === 1 ? "analysis" : "analyses"}
                  </span>
                </div>

                {/* Latest insight always visible */}
                <InsightRow insight={latest} />

                {/* Expanded older insights */}
                {isExpanded && rest.length > 0 && (
                  <div className="divide-y divide-border border-t border-border">
                    {rest.map((insight) => (
                      <InsightRow key={insight.id} insight={insight} />
                    ))}
                  </div>
                )}

                {/* Show more / less toggle */}
                {rest.length > 0 && (
                  <button
                    onClick={() => toggleExpanded(snippet?.id)}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-accent/5 border-t border-border transition-colors"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        Show less
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        Show {rest.length} more{" "}
                        {rest.length === 1 ? "analysis" : "analyses"}
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
