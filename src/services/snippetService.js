import { supabase } from "./supabaseClient"

export const createSnippet = async (userId, snippetData) => {
    const { data, error } = await supabase
        .from('snippets')
        .insert({user_id: userId, ...snippetData});
    if (error) throw error;
    return data;
}

export const getSnippets = async (userId) => {
    const {data, error } = await supabase
        .from('snippets')
        .select("*")
        .eq('user_id', userId)
    if (error) throw error;
    return data;
}

export const updateSnippet = async (id, updates) => {
    const {data, error } = await supabase
        .from('snippets')
        .update(updates)
        .eq('id', id)
    if (error) throw error;
    return data
}

export const deleteSnippet = async (id) => {
    const {data, error } = await supabase   
        .from('snippets')
        .delete()
        .eq('id', id)
    if (error) throw error;
    return data
}
export const getSnippetById = async (id) => {
    const { data, error } = await supabase
        .from('snippets')
        .select('*')
        .eq('id', id)
        .single();
    if (error) throw error;
    return data;
}
export const saveAIInsight = async (snippetId, insightType, content) => {
    const { data, error } = await supabase
        .from('ai_insights')
        .insert({
            snippet_id: snippetId,
            insight_type: insightType,
            content: content
        });
    if (error) throw error;
    return data;
}

export const getAIInsights = async (snippetId) => {
    const { data, error } = await supabase
        .from('ai_insights')
        .select('*')
        .eq('snippet_id', snippetId);
    if (error) throw error;
    return data;
}

export const saveSnippetVersion = async (snippetId, versionNumber, code) => {
    const { data, error } = await supabase
        .from('snippet_versions')
        .insert({ snippet_id: snippetId, version_number: versionNumber, code });
    if (error) throw error;
    return data;
};

export const getSnippetVersions = async (snippetId) => {
    const { data, error } = await supabase
        .from('snippet_versions')
        .select('*')
        .eq('snippet_id', snippetId)
        .order('version_number', { ascending: false });
    if (error) throw error;
    return data || [];
};

export const getAllVersionsForUser = async (userId) => {
    const { data: snippets, error: snippetsError } = await supabase
        .from('snippets')
        .select('id, title, language, code, created_at, tags')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
    if (snippetsError) throw snippetsError;
    if (!snippets?.length) return [];

    const snippetIds = snippets.map(s => s.id);
    const { data: versions, error: versionsError } = await supabase
        .from('snippet_versions')
        .select('*')
        .in('snippet_id', snippetIds)
        .order('version_number', { ascending: false });
    if (versionsError) throw versionsError;

    const versionsBySnippet = {};
    for (const v of (versions || [])) {
        if (!versionsBySnippet[v.snippet_id]) versionsBySnippet[v.snippet_id] = [];
        versionsBySnippet[v.snippet_id].push(v);
    }

    return snippets.map(s => ({
        ...s,
        pastVersions: versionsBySnippet[s.id] || []
    }));
};

export const getAIInsightsForUser = async (userId) => {
    const { data: snippets, error: snippetsError } = await supabase
        .from('snippets')
        .select('id, title, language')
        .eq('user_id', userId);
    if (snippetsError) throw snippetsError;
    if (!snippets || snippets.length === 0) return [];

    const snippetIds = snippets.map(s => s.id);
    const { data: insightsData, error: insightsError } = await supabase
        .from('ai_insights')
        .select('*')
        .in('snippet_id', snippetIds)
        .order('created_at', { ascending: false });
    if (insightsError) throw insightsError;

    const snippetMap = Object.fromEntries(snippets.map(s => [s.id, s]));
    return (insightsData || []).map(insight => ({
        ...insight,
        snippet: snippetMap[insight.snippet_id]
    }));
}