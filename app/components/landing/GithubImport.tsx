import { useState } from 'react';
import JSZip from 'jszip';
import { toast } from 'sonner';
import { filesToArtifacts } from '~/utils/fileUtils';
import { webcontainer } from '~/lib/webcontainer';

interface GithubImportProps {
    onImport: (message: string) => void;
}

export function GithubImport({ onImport }: GithubImportProps) {
    const [repoUrl, setRepoUrl] = useState('');
    const [loading, setLoading] = useState(false);

    const handleImport = async () => {
        if (!repoUrl) return;

        setLoading(true);
        try {
            const response = await fetch(`/api/github-import?repo=${encodeURIComponent(repoUrl)}`);
            if (!response.ok) {
                throw new Error('Failed to fetch repository');
            }

            const blob = await response.blob();
            const zip = await JSZip.loadAsync(blob);

            const files: { [path: string]: { content: string } } = {};
            const wc = await webcontainer;

            // Iterate over files
            for (const [relativePath, file] of Object.entries(zip.files)) {
                if (file.dir) continue;

                // Remove the top-level directory (github zipballs usually have one)
                const pathParts = relativePath.split('/');
                pathParts.shift(); // Remove root folder
                const cleanPath = pathParts.join('/');

                if (!cleanPath) continue;

                // Skip .git and other unwanted files
                if (cleanPath.startsWith('.git/') || cleanPath.includes('/.git/')) continue;
                if (cleanPath.endsWith('.png') || cleanPath.endsWith('.jpg') || cleanPath.endsWith('.jpeg') || cleanPath.endsWith('.gif') || cleanPath.endsWith('.ico')) continue;

                // Read content
                const content = await file.async('string');

                // Check if binary (simple check)
                if (content.includes('\0')) continue;

                files[cleanPath] = { content };

                // Write to WebContainer
                try {
                    await wc.fs.writeFile(cleanPath, content);
                } catch (e) {
                    console.error(`Failed to write ${cleanPath}`, e);
                }
            }

            const artifact = filesToArtifacts(files, `github-import-${Date.now()}`);
            const message = `I have imported the repository ${repoUrl}. Here are the files:\n${artifact}\n\nPlease help me improve it.`;

            onImport(message);
            toast.success('Repository imported successfully!');

        } catch (error) {
            console.error(error);
            toast.error('Failed to import repository');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col gap-4 w-full max-w-md">
            <div className="flex gap-2">
                <input
                    type="text"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="GitHub Repo URL (e.g. owner/repo)"
                    className="flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            handleImport();
                        }
                    }}
                />
                <button
                    onClick={handleImport}
                    disabled={loading || !repoUrl}
                    className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
                >
                    {loading ? 'Importing...' : 'Import'}
                </button>
            </div>
        </div>
    );
}
