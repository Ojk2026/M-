"use client";

import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { Search, Star, GitFork, Folder, File, Download, X, Loader2, AlertCircle } from "lucide-react";

interface Repository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  owner: {
    login: string;
    avatar_url: string;
  };
}

interface FileItem {
  name: string;
  path: string;
  type: "file" | "dir";
  size?: number;
  download_url?: string;
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [repos, setRepos] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [building, setBuilding] = useState(false);

  const searchRepos = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setRepos([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/github/search?q=${encodeURIComponent(searchQuery)}`);
      if (!res.ok) {
        if (res.status === 403) throw new Error("API rate limit exceeded. Please try again later.");
        throw new Error("Failed to search repositories");
      }
      const data = await res.json();
      setRepos(data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setRepos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) searchRepos(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, searchRepos]);

  const fetchFiles = async (repo: Repository) => {
    setSelectedRepo(repo);
    setFilesLoading(true);
    setSelectedFiles(new Set());
    try {
      const res = await fetch(`/api/github/contents?repo=${encodeURIComponent(repo.full_name)}`);
      if (!res.ok) throw new Error("Failed to fetch files");
      const data = await res.json();
      setFiles(Array.isArray(data) ? data : []);
    } catch {
      setFiles([]);
    } finally {
      setFilesLoading(false);
    }
  };

  const toggleFileSelection = (path: string, type: string) => {
    const newSelected = new Set(selectedFiles);
    if (type === "dir") {
      if (newSelected.has(path)) {
        newSelected.delete(path);
      } else {
        newSelected.add(path);
      }
    } else {
      if (newSelected.has(path)) {
        newSelected.delete(path);
      } else {
        newSelected.add(path);
      }
    }
    setSelectedFiles(newSelected);
  };

  const buildProject = async () => {
    if (!selectedRepo || selectedFiles.size === 0) return;
    setBuilding(true);
    try {
      const res = await fetch("/api/github/build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repo: selectedRepo.full_name,
          files: Array.from(selectedFiles),
        }),
      });
      if (!res.ok) throw new Error("Failed to build project");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${selectedRepo.name}-project.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Failed to build project");
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="fixed top-0 left-0 right-0 z-50 bg-[var(--bg-surface)] border-b border-[var(--border)] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[var(--accent-primary)] rounded-lg flex items-center justify-center">
              <Folder className="w-5 h-5 text-[var(--bg-primary)]" />
            </div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">GitHub Builder</h1>
          </div>
        </div>
      </header>

      <main className="flex-1 pt-24 pb-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-10">
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search GitHub repositories..."
                className="w-full bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg py-4 pl-12 pr-4 text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)] transition-all"
              />
            </div>
          </div>

          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg p-4">
                  <div className="skeleton h-5 w-3/4 rounded mb-3" />
                  <div className="skeleton h-4 w-full rounded mb-2" />
                  <div className="skeleton h-4 w-2/3 rounded" />
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center gap-3 py-12">
              <AlertCircle className="w-6 h-6 text-[var(--error)]" />
              <span className="text-[var(--error)]">{error}</span>
            </div>
          )}

          {!loading && !error && repos.length === 0 && query && (
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-[var(--text-secondary)] mx-auto mb-4 opacity-50" />
              <p className="text-[var(--text-secondary)]">No repositories found for &quot;{query}&quot;</p>
            </div>
          )}

          {!loading && repos.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {repos.map((repo) => (
                <button
                  key={repo.id}
                  onClick={() => fetchFiles(repo)}
                  className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-lg p-4 text-left hover:bg-[var(--bg-surface-hover)] hover:-translate-y-0.5 transition-all group"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <Image src={repo.owner.avatar_url} alt="" width={32} height={32} className="rounded-full" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-[var(--text-primary)] truncate group-hover:text-[var(--accent-primary)]">
                        {repo.name}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)] truncate">{repo.owner.login}</p>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] line-clamp-2 mb-3 h-10">
                    {repo.description || "No description"}
                  </p>
                  <div className="flex items-center gap-4 text-sm">
                    {repo.language && (
                      <span className="text-[var(--accent-primary)] font-mono text-xs">{repo.language}</span>
                    )}
                    <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                      <Star className="w-4 h-4" /> {repo.stargazers_count.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                      <GitFork className="w-4 h-4" /> {repo.forks_count.toLocaleString()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </main>

      {selectedRepo && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedRepo(null)}>
          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">{selectedRepo.name}</h2>
                <p className="text-sm text-[var(--text-secondary)]">{selectedRepo.full_name}</p>
              </div>
              <button onClick={() => setSelectedRepo(null)} className="p-2 hover:bg-[var(--bg-surface-hover)] rounded-lg transition-colors">
                <X className="w-5 h-5 text-[var(--text-secondary)]" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {filesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 text-[var(--accent-primary)] animate-spin" />
                </div>
              ) : files.length === 0 ? (
                <p className="text-center text-[var(--text-secondary)] py-8">No files found</p>
              ) : (
                <div className="space-y-1">
                  {files.map((file) => (
                    <div key={file.path} className="flex items-center gap-2 p-2 rounded hover:bg-[var(--bg-surface-hover)]">
                      <input
                        type="checkbox"
                        checked={selectedFiles.has(file.path)}
                        onChange={() => toggleFileSelection(file.path, file.type)}
                        className="w-4 h-4 rounded border-[var(--border)] bg-[var(--bg-primary)] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]"
                      />
                      {file.type === "dir" ? (
                        <Folder className="w-4 h-4 text-[var(--accent-primary)]" />
                      ) : (
                        <File className="w-4 h-4 text-[var(--text-secondary)]" />
                      )}
                      <span className="text-[var(--text-primary)] font-mono text-sm">{file.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="p-4 border-t border-[var(--border)] flex justify-end gap-3">
              <button
                onClick={() => setSelectedRepo(null)}
                className="px-4 py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={buildProject}
                disabled={selectedFiles.size === 0 || building}
                className="flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] text-[var(--bg-primary)] rounded-lg font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {building ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                Build Project ({selectedFiles.size})
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="py-6 text-center text-[var(--text-secondary)] text-sm border-t border-[var(--border)]">
        <p>Built with Next.js + GitHub API</p>
      </footer>
    </div>
  );
}