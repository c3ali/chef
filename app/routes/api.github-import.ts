import { type LoaderFunctionArgs } from '@vercel/remix';

export async function loader({ request }: LoaderFunctionArgs) {
    const url = new URL(request.url);
    const repoUrl = url.searchParams.get('repo');

    if (!repoUrl) {
        return new Response('Missing repo URL', { status: 400 });
    }

    // Extract owner and repo from URL
    // Supported formats:
    // https://github.com/owner/repo
    // https://github.com/owner/repo.git
    // owner/repo
    let owner, repo;
    try {
        if (repoUrl.startsWith('http')) {
            const pathname = new URL(repoUrl).pathname.replace(/\.git$/, '');
            const parts = pathname.split('/').filter(Boolean);
            owner = parts[0];
            repo = parts[1];
        } else {
            const parts = repoUrl.split('/');
            owner = parts[0];
            repo = parts[1];
        }
    } catch (e) {
        return new Response('Invalid repo URL', { status: 400 });
    }

    if (!owner || !repo) {
        return new Response('Invalid repo URL', { status: 400 });
    }

    // 1. Get default branch
    const repoInfoResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: {
            'User-Agent': 'Chef-Agent',
            'Accept': 'application/vnd.github.v3+json',
        },
    });

    if (!repoInfoResponse.ok) {
        return new Response('Failed to fetch repo info', { status: repoInfoResponse.status });
    }

    const repoInfo = await repoInfoResponse.json();
    const defaultBranch = repoInfo.default_branch;

    // 2. Get zipball
    const zipResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/zipball/${defaultBranch}`, {
        headers: {
            'User-Agent': 'Chef-Agent',
            'Accept': 'application/vnd.github.v3+json',
        },
    });

    if (!zipResponse.ok) {
        return new Response('Failed to fetch zipball', { status: zipResponse.status });
    }

    return new Response(zipResponse.body, {
        headers: {
            'Content-Type': 'application/zip',
            'Content-Disposition': `attachment; filename="${repo}-${defaultBranch}.zip"`,
        },
    });
}
