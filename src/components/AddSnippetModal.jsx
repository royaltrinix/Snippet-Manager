import React, { useState } from 'react'
import { createSnippet } from '../services/snippetService'
import { useAuth } from '../context/AuthContext'
import { X } from "lucide-react"

const AddSnippetModal = ({isOpen, onClose}) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [language, setLanguage] = useState('');
    const [code, setCode] = useState('');
    const [tags, setTags] = useState('');
    const [isPublic, setIsPublic] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            const tagsArray = tags.split(',').map(tag => tag.trim().toLowerCase()).filter(Boolean);
            
            await createSnippet(user.id, {
                title,
                description,
                language,
                code,
                tags: tagsArray,
                is_public: isPublic
            });
            
            setTitle('');
            setDescription('');
            setLanguage('');
            setCode('');
            setTags('');
            setIsPublic(false);
            
            onClose();
        } catch (error) {
            console.error('Error creating snippet:', error);
            alert('Failed to create snippet');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
    
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg border border-border bg-card shadow-lg">
            <div className="sticky top-0 flex items-center justify-between border-b border-border bg-card p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-bold">Add New Snippet</h2>
              <button onClick={onClose} className="p-2 hover:bg-accent/10 rounded-md transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
    
            <form onSubmit={handleSubmit}>
              <div className="p-4 sm:p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Give your snippet a name..."
                    className="w-full px-3 py-2 rounded-md bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    required
                  />
                </div>
      
                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What does this snippet do?"
                    rows={3}
                    className="w-full px-3 py-2 rounded-md bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                  />
                </div>
      
                <div>
                  <label className="block text-sm font-medium mb-2">Language</label>
                  <select 
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-3 py-2 rounded-md bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    required
                  >
                    <option value="">Select language...</option>
                    <option value="javascript">JavaScript</option>
                    <option value="typescript">TypeScript</option>
                    <option value="python">Python</option>
                    <option value="react">React</option>
                    <option value="css">CSS</option>
                    <option value="java">Java</option>
                    <option value="other">Other</option>
                  </select>
                </div>
      
                <div>
                  <label className="block text-sm font-medium mb-2">Code</label>
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Paste your code here..."
                    rows={10}
                    className="w-full px-3 py-2 rounded-md bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-mono text-sm resize-none"
                    required
                  />
                </div>
      
                <div>
                  <label className="block text-sm font-medium mb-2">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="react, hooks, custom..."
                    className="w-full px-3 py-2 rounded-md bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
      
                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="public" 
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="rounded border-border" 
                  />
                  <label htmlFor="public" className="text-sm cursor-pointer">
                    Make this snippet public
                  </label>
                </div>
      
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-2.5 rounded-md border border-border hover:bg-accent/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-4 py-2.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Snippet'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
    )
}

export default AddSnippetModal