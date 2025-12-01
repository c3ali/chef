type = "text"
value = { repoUrl }
onChange = {(e) => setRepoUrl(e.target.value)}
placeholder = "GitHub Repo URL (e.g. owner/repo)"
className = "flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
onKeyDown = {(e) => {
    if (e.key === 'Enter') {
        handleImport();
    }
}}
                />
    < button
onClick = { handleImport }
disabled = { loading || !repoUrl}
className = "rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
    >
    { loading? 'Importing...': 'Import' }
                </button >
            </div >
        </div >
    );
}
