import { useState, useEffect } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Globe,
  Lock,
  Star,
  Clock,
  Code2,
  Sparkles,
  GitBranch,
  Copy,
  Check,
} from "lucide-react";
import {
  getSnippetById,
  updateSnippet,
  deleteSnippet,
  saveAIInsight,
  getAIInsights,
  saveSnippetVersion,
  getSnippetVersions,
} from "../services/snippetService";
import {
  explainCode,
  reviewCode,
  generateExamples,
} from "../services/aiService";
import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";
import MarkdownRenderer from "../components/MarkdownRenderer";

export default function SnippetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { triggerRefresh } = useOutletContext();

  const [snippet, setSnippet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    code: "",
    language: "",
    tags: [],
    is_public: false,
  });
  const [tagsInput, setTagsInput] = useState("");
  const [versions, setVersions] = useState([]);
  const [viewingVersion, setViewingVersion] = useState(null);

  // AI Feature states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiType, setAiType] = useState(null); // 'explain', 'review', 'examples'
  const [explainLevel, setExplainLevel] = useState("beginner");
  const [cachedInsights, setCachedInsights] = useState({});

  useEffect(() => {
    fetchSnippet();
  }, [id]);

  useEffect(() => {
    const loadInsights = async () => {
      try {
        const insights = await getAIInsights(id);
        const map = {};
        for (const insight of insights) {
          if (!map[insight.insight_type]) {
            map[insight.insight_type] = insight.content;
          }
        }
        setCachedInsights(map);
      } catch (error) {
        console.error("Error loading AI insights:", error);
      }
    };
    loadInsights();
  }, [id]);

  useEffect(() => {
    const loadVersions = async () => {
      try {
        const data = await getSnippetVersions(id);
        setVersions(data);
      } catch (error) {
        console.error("Error loading versions:", error);
      }
    };
    loadVersions();
  }, [id]);

  useEffect(() => {
    if (snippet) {
      Prism.highlightAll();
      setEditForm({
        title: snippet.title,
        description: snippet.description || "",
        code: snippet.code,
        language: snippet.language,
        tags: snippet.tags || [],
        is_public: snippet.is_public,
      });
      setTagsInput((snippet.tags || []).join(", "));
    }
  }, [snippet]);

  const fetchSnippet = async () => {
    try {
      const data = await getSnippetById(id);
      setSnippet(data);
    } catch (error) {
      console.error("Error fetching snippet:", error);
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      await updateSnippet(id, { is_favourite: !snippet.is_favourite });
      setSnippet({ ...snippet, is_favourite: !snippet.is_favourite });
      triggerRefresh();
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this snippet?")) {
      try {
        await deleteSnippet(id);
        navigate("/dashboard");
      } catch (error) {
        console.error("Error deleting snippet:", error);
        alert("Failed to delete snippet");
      }
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Error copying to clipboard:", error);
    }
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditForm({
      title: snippet.title,
      description: snippet.description || "",
      code: snippet.code,
      language: snippet.language,
      tags: snippet.tags || [],
      is_public: snippet.is_public,
    });
    setTagsInput((snippet.tags || []).join(", "));
  };

  const handleSaveEdit = async () => {
    try {
      const tagsArray = tagsInput
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter((tag) => tag);
      const updatedData = { ...editForm, tags: tagsArray };
      const currentVersionNum = versions.length + 1;
      await saveSnippetVersion(id, currentVersionNum, snippet.code);
      await updateSnippet(id, updatedData);
      const updatedVersions = await getSnippetVersions(id);
      setVersions(updatedVersions);
      setSnippet({ ...snippet, ...updatedData });
      setIsEditing(false);
      triggerRefresh();
    } catch (error) {
      console.error("Error updating snippet:", error);
      alert("Failed to update snippet");
    }
  };

  const handleRestoreVersion = async (version) => {
    if (!window.confirm(`Restore to v${version.version_number}?`)) return;
    try {
      const currentVersionNum = versions.length + 1;
      await saveSnippetVersion(id, currentVersionNum, snippet.code);
      await updateSnippet(id, { code: version.code });
      const updatedVersions = await getSnippetVersions(id);
      setVersions(updatedVersions);
      setSnippet({ ...snippet, code: version.code });
      setViewingVersion(null);
    } catch (error) {
      console.error("Error restoring version:", error);
      alert("Failed to restore version");
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleTagsChange = (e) => {
    setTagsInput(e.target.value);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading snippet...</p>
      </div>
    );
  }

  if (!snippet) {
    return null;
  }

  const handleExplainCode = async (level) => {
    setAiType("explain");
    setExplainLevel(level);

    const insightType = `explain_${level}`;
    if (cachedInsights[insightType]) {
      setAiResult(cachedInsights[insightType]);
      return;
    }

    setAiLoading(true);
    try {
      const result = await explainCode(snippet.code, snippet.language, level);
      setAiResult(result);
      await saveAIInsight(id, insightType, result);
      setCachedInsights((prev) => ({ ...prev, [insightType]: result }));
    } catch (error) {
      console.error("Error explaining code:", error);
      setAiResult("Failed to get explanation.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleReviewCode = async () => {
    setAiType("review");

    if (cachedInsights["review"]) {
      setAiResult(cachedInsights["review"]);
      return;
    }

    setAiLoading(true);
    try {
      const result = await reviewCode(snippet.code, snippet.language);
      setAiResult(result);
      await saveAIInsight(id, "review", result);
      setCachedInsights((prev) => ({ ...prev, review: result }));
    } catch (error) {
      console.error("Error reviewing code:", error);
      setAiResult("Failed to get review.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateExamples = async () => {
    setAiType("examples");

    if (cachedInsights["examples"]) {
      setAiResult(cachedInsights["examples"]);
      return;
    }

    setAiLoading(true);
    try {
      const result = await generateExamples(snippet.code, snippet.language);
      setAiResult(result);
      await saveAIInsight(id, "examples", result);
      setCachedInsights((prev) => ({ ...prev, examples: result }));
    } catch (error) {
      console.error("Error generating examples:", error);
      setAiResult("Failed to get examples. please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const closeAIResult = () => {
    setAiResult(null);
    setAiType(null);
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back</span>
      </button>

      {/* Header Section */}
      <div className="mb-6">
        {!isEditing ? (
          <>
            <div className="flex items-start justify-between mb-4 gap-3">
              <div className="flex-1 min-w-0">
                <h1 className="text-xl sm:text-3xl font-bold mb-2 truncate">{snippet.title}</h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{formatDate(snippet.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Code2 className="h-4 w-4" />
                    <span className="capitalize">{snippet.language}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {snippet.is_public ? (
                      <>
                        <Globe className="h-4 w-4" />
                        <span>Public</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        <span>Private</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={toggleFavorite}
                  className="p-2 hover:bg-accent/10 rounded-md transition-colors cursor-pointer"
                >
                  <Star
                    className={`h-5 w-5 ${
                      snippet.is_favourite
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground"
                    }`}
                  />
                </button>
                {snippet.user_id === user?.id && (
                  <>
                    <button
                      onClick={handleEditClick}
                      className="p-2 hover:bg-accent/10 rounded-md transition-colors cursor-pointer"
                    >
                      <Edit className="h-5 w-5 text-muted-foreground" />
                    </button>
                    <button
                      onClick={handleDelete}
                      className="p-2 hover:bg-destructive/10 rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-5 w-5 text-destructive" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Description */}
            {snippet.description && (
              <p className="text-muted-foreground mb-4">
                {snippet.description}
              </p>
            )}

            {/* Tags */}
            {snippet.tags && snippet.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {snippet.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-secondary px-3 py-1 text-sm text-secondary-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            {/* Edit Form */}
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <input
                type="text"
                name="title"
                value={editForm.title}
                onChange={handleInputChange}
                className="w-full px-3 py-2 rounded-md border border-border bg-background text-foreground"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={editForm.description}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-3 py-2 rounded-md border border-border bg-background text-foreground resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Language</label>
              <select
                name="language"
                value={editForm.language}
                onChange={handleInputChange}
                className="w-full px-3 py-2 rounded-md border border-border bg-background text-foreground"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="typescript">TypeScript</option>
                <option value="go">Go</option>
                <option value="rust">Rust</option>
                <option value="php">PHP</option>
                <option value="ruby">Ruby</option>
                <option value="sql">SQL</option>
                <option value="html">HTML</option>
                <option value="css">CSS</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={handleTagsChange}
                placeholder="React, JavaScript, Hooks"
                className="w-full px-3 py-2 rounded-md border border-border bg-background text-foreground"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="is_public"
                id="is_public"
                checked={editForm.is_public}
                onChange={handleInputChange}
                className="cursor-pointer"
              />
              <label htmlFor="is_public" className="text-sm cursor-pointer">
                Make this snippet public
              </label>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
              >
                Save Changes
              </button>
              <button
                onClick={handleCancelEdit}
                className="px-4 py-2 rounded-md border border-border hover:bg-accent/10 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Code Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-semibold">Code</h2>
          {!isEditing && (
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          )}
        </div>

        {!isEditing ? (
          <>
            <div className="rounded-lg border border-border bg-muted overflow-hidden">
              <pre className="p-4 overflow-x-auto">
                <code className={`language-${snippet.language}`}>
                  {snippet.code}
                </code>
              </pre>
            </div>

            <div className="mt-2 text-xs text-muted-foreground">
              {snippet.code.split("\n").length} lines • {snippet.code.length}{" "}
              characters
            </div>
          </>
        ) : (
          <div>
            <textarea
              name="code"
              value={editForm.code}
              onChange={handleInputChange}
              rows="15"
              className="w-full px-3 py-2 rounded-md border border-border bg-background text-foreground font-mono text-sm resize-none"
            />
            <div className="mt-2 text-xs text-muted-foreground">
              {editForm.code.split("\n").length} lines • {editForm.code.length}{" "}
              characters
            </div>
          </div>
        )}
      </div>

      {/* AI Features Section */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-3">AI Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Explain Code - with dropdown for levels */}
          <div className="relative group">
            <button
              onClick={() => handleExplainCode("beginner")}
              disabled={aiLoading}
              className="w-full flex items-center gap-2 p-4 rounded-lg border border-border bg-card hover:border-primary/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Sparkles className="h-5 w-5 text-primary" />
              <div className="text-left">
                <div className="font-medium text-sm">Explain Code</div>
                <div className="text-xs text-muted-foreground">
                  Get AI explanation
                </div>
              </div>
            </button>

            {/* Dropdown for explanation levels */}
            <div className="absolute left-0 mt-2 w-full bg-card border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
              <button
                onClick={() => handleExplainCode("beginner")}
                disabled={aiLoading}
                className="w-full text-left px-4 py-2 hover:bg-accent/10 transition-colors text-sm disabled:opacity-50"
              >
                Beginner Level
              </button>
              <button
                onClick={() => handleExplainCode("interview")}
                disabled={aiLoading}
                className="w-full text-left px-4 py-2 hover:bg-accent/10 transition-colors text-sm disabled:opacity-50"
              >
                Interview Level
              </button>
              <button
                onClick={() => handleExplainCode("production")}
                disabled={aiLoading}
                className="w-full text-left px-4 py-2 hover:bg-accent/10 transition-colors text-sm disabled:opacity-50"
              >
                Production Level
              </button>
            </div>
          </div>

          {/* Review Code */}
          <button
            onClick={handleReviewCode}
            disabled={aiLoading}
            className="flex items-center gap-2 p-4 rounded-lg border border-border bg-card hover:border-primary/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Code2 className="h-5 w-5 text-primary" />
            <div className="text-left">
              <div className="font-medium text-sm">Review Code</div>
              <div className="text-xs text-muted-foreground">
                AI code review
              </div>
            </div>
          </button>

          {/* Generate Examples */}
          <button
            onClick={handleGenerateExamples}
            disabled={aiLoading}
            className="flex items-center gap-2 p-4 rounded-lg border border-border bg-card hover:border-primary/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <GitBranch className="h-5 w-5 text-primary" />
            <div className="text-left">
              <div className="font-medium text-sm">Generate Examples</div>
              <div className="text-xs text-muted-foreground">
                Similar code examples
              </div>
            </div>
          </button>
        </div>

        {/* AI Result Display */}
        {aiResult && (
          <div className="mt-4 rounded-xl border border-border/50 bg-gradient-to-br from-card to-card/50 p-6 shadow-lg backdrop-blur-sm">
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-border/50">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                {aiType === "explain" && `Code Explanation (${explainLevel})`}
                {aiType === "review" && "Code Review"}
                {aiType === "examples" && "Similar Examples"}
              </h3>
              <button
                onClick={closeAIResult}
                className="text-muted-foreground hover:text-foreground transition-colors hover:bg-accent/10 rounded-md p-1"
              >
                ✕
              </button>
            </div>
            <div className="overflow-hidden prose prose-sm max-w-none">
              <MarkdownRenderer content={aiResult} />
            </div>
          </div>
        )}

        {/* Loading State */}
        {aiLoading && (
          <div className="mt-4 rounded-lg border border-border bg-card p-6 text-center">
            <div className="flex items-center justify-center gap-2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
              <span className="text-muted-foreground">
                AI is analyzing your code...
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Version History Section */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-3">Version History</h2>
        <div className="rounded-lg border border-border bg-card divide-y divide-border overflow-hidden">
          {/* Current version */}
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <GitBranch className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="font-medium flex items-center gap-2">
                  v{versions.length + 1}
                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                    current
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  {formatDate(snippet.created_at)}
                </div>
              </div>
            </div>
          </div>

          {/* Past versions */}
          {versions.map((v) => (
            <div key={v.id}>
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                    <GitBranch className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="font-medium text-muted-foreground">
                      v{v.version_number}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {formatDate(v.created_at)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setViewingVersion(
                        viewingVersion === v.id ? null : v.id
                      )
                    }
                    className="px-3 py-1.5 text-xs rounded-md border border-border hover:bg-accent/10 transition-colors cursor-pointer"
                  >
                    {viewingVersion === v.id ? "Hide" : "View Code"}
                  </button>
                  <button
                    onClick={() => handleRestoreVersion(v)}
                    className="px-3 py-1.5 text-xs rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors cursor-pointer"
                  >
                    Restore
                  </button>
                </div>
              </div>
              {viewingVersion === v.id && (
                <div className="px-4 pb-4">
                  <div className="rounded-lg border border-border bg-muted overflow-hidden">
                    <pre className="p-4 overflow-x-auto text-sm font-mono">
                      <code>{v.code}</code>
                    </pre>
                  </div>
                </div>
              )}
            </div>
          ))}

          {versions.length === 0 && (
            <div className="p-4 text-sm text-muted-foreground text-center">
              No edit history yet. Edits will be saved here automatically.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
