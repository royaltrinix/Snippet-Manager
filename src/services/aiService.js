const API_URL = `${import.meta.env.VITE_API_URL}/api`;

export const explainCode = async (code, language, level = 'beginner') => {
    try {
        const response = await fetch(`${API_URL}/explain`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, language, level })
        });

        if (!response.ok) throw new Error('Failed to explain code');
        
        const data = await response.json();
        return data.result;
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
};

export const reviewCode = async (code, language) => {
    try {
        const response = await fetch(`${API_URL}/review`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, language })
        });

        if (!response.ok) throw new Error('Failed to review code');
        
        const data = await response.json();
        return data.result;
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
};

export const searchSnippets = async (query, snippets) => {
    try {
        const response = await fetch(`${API_URL}/search`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, snippets })
        });

        if (!response.ok) throw new Error('Failed to search snippets');

        const data = await response.json();
        return data.results; // [{ id, reason }, ...]
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
};

export const generateExamples = async (code, language) => {
    try {
        const response = await fetch(`${API_URL}/examples`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, language })
        });

        if (!response.ok) throw new Error('Failed to generate examples');
        
        const data = await response.json();
        return data.result;
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
};