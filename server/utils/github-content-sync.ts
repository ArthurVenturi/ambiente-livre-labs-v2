import { parseDocument } from 'yaml'

interface GitHubContentSyncConfig {
  token: string
  owner: string
  repository: string
  branch: string
}

interface GitHubRepository {
  full_name: string
  html_url: string
  stargazers_count: number
  license: { spdx_id: string | null } | null
  created_at: string
  updated_at: string
  owner: { login: string, avatar_url: string }
}

interface GitHubRelease {
  tag_name: string
  published_at: string | null
  created_at: string
  html_url: string
}

interface GitHubContributor {
  login: string
  avatar_url: string
  html_url: string
}

interface GitHubContentFile {
  path: string
  sha: string
  content: string
}

interface GitHubTree {
  truncated: boolean
  tree: Array<{ path: string, type: string }>
}

interface PluginGitHubMetadata {
  stars: number
  license: string | null
  contributorCount: number
  downloadUrl: string
  createdAt: string
  updatedAt: string
  htmlUrl: string
  owner: { login: string, avatarUrl: string }
  release: { tag: string, publishedAt: string, url: string } | null
  contributors: Array<{ login: string, avatarUrl: string, url: string }>
}

interface PluginDocument {
  repository?: string
  github?: Record<string, unknown>
}

type Fetcher = typeof fetch

const githubApiVersion = '2026-03-10'

function encodeBase64(value: string) {
  const bytes = new TextEncoder().encode(value)
  let binary = ''

  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000))
  }

  return btoa(binary)
}

function decodeBase64(value: string) {
  const binary = atob(value.replace(/\s/g, ''))
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0))

  return new TextDecoder().decode(bytes)
}

function repositoryKey(value: string | undefined) {
  if (!value) return

  try {
    const url = new URL(value)
    if (url.hostname.toLowerCase() !== 'github.com') return

    const [owner, repository] = url.pathname.split('/').filter(Boolean)
    if (!owner || !repository) return

    return `${owner}/${repository.replace(/\.git$/i, '')}`.toLowerCase()
  } catch {
    return
  }
}

function splitFrontmatter(markdown: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(markdown)
  if (!match) {
    throw new Error('Plugin Markdown file is missing YAML frontmatter')
  }

  const yaml = match[1]
  if (yaml === undefined) {
    throw new Error('Plugin Markdown file has invalid YAML frontmatter delimiters')
  }

  return { yaml, body: markdown.slice(match[0].length) }
}

function updateFrontmatter(markdown: string, metadata: PluginGitHubMetadata) {
  const { yaml, body } = splitFrontmatter(markdown)
  const document = parseDocument(yaml)

  if (document.errors.length) {
    throw new Error('Plugin Markdown file contains invalid YAML frontmatter')
  }

  const frontmatter = document.toJS() as PluginDocument
  document.set('github', { ...frontmatter.github, ...metadata })

  return `---\n${document.toString()}---\n${body}`
}

function githubApiUrl(owner: string, repository: string, path: string) {
  const baseUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`
  return path ? `${baseUrl}/${path}` : baseUrl
}

async function githubRequest<T>(
  url: string,
  token: string,
  fetcher: Fetcher,
  allowNotFound = false,
): Promise<T | undefined> {
  const response = await fetcher(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': githubApiVersion,
    },
  })

  if (allowNotFound && response.status === 404) return
  if (!response.ok) {
    throw new Error(`GitHub API request failed with status ${response.status}`)
  }

  return await response.json() as T
}

function validateRepositoryName(fullName: string) {
  const [owner, repository, ...extra] = fullName.split('/')
  if (!owner || !repository || extra.length || !/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(repository)) {
    throw new Error('GitHub webhook contains an invalid repository name')
  }

  return { owner, repository }
}

async function getPluginFiles(
  config: GitHubContentSyncConfig,
  targetRepository: string,
  fetcher: Fetcher,
) {
  const treeUrl = `${githubApiUrl(config.owner, config.repository, `git/trees/${encodeURIComponent(config.branch)}`)}?recursive=1`
  const tree = await githubRequest<GitHubTree>(treeUrl, config.token, fetcher)
  if (!tree || tree.truncated || !Array.isArray(tree.tree)) {
    throw new Error('GitHub content tree is unavailable or truncated')
  }

  const paths = tree.tree
    .filter(item => item.type === 'blob' && /^content\/(?:en|pt-BR)\/plugins\/[^/]+\.md$/.test(item.path))
    .map(item => item.path)

  const files = await Promise.all(paths.map(async (path) => {
    const contentUrl = `${githubApiUrl(config.owner, config.repository, `contents/${path.split('/').map(encodeURIComponent).join('/')}`)}?ref=${encodeURIComponent(config.branch)}`
    const file = await githubRequest<GitHubContentFile>(contentUrl, config.token, fetcher)
    if (!file) throw new Error(`GitHub content file ${path} was not returned`)
    if (typeof file.content !== 'string') {
      throw new Error(`GitHub content file ${path} has no encoded content`)
    }

    const markdown = decodeBase64(file.content)
    const { yaml } = splitFrontmatter(markdown)
    const frontmatter = parseDocument(yaml)

    if (frontmatter.errors.length) {
      throw new Error(`Plugin Markdown file ${path} contains invalid YAML frontmatter`)
    }

    const document = frontmatter.toJS() as PluginDocument
    return repositoryKey(document.repository) === targetRepository
      ? { path, sha: file.sha, markdown }
      : undefined
  }))

  return files.filter(file => file !== undefined)
}

async function getMetadata(
  owner: string,
  repository: string,
  token: string,
  fetcher: Fetcher,
): Promise<PluginGitHubMetadata> {
  const baseUrl = githubApiUrl(owner, repository, '')
  const repositoryData = await githubRequest<GitHubRepository>(baseUrl, token, fetcher)
  if (!repositoryData) throw new Error('GitHub repository metadata was not returned')

  const [release, contributors] = await Promise.all([
    githubRequest<GitHubRelease>(
      `${githubApiUrl(owner, repository, 'releases/latest')}`,
      token,
      fetcher,
      true,
    ),
    githubRequest<GitHubContributor[]>(
      `${githubApiUrl(owner, repository, 'contributors')}?per_page=100`,
      token,
      fetcher,
    ),
  ])

  if (!Array.isArray(contributors)) {
    throw new Error('GitHub contributors response was not returned')
  }

  return {
    stars: repositoryData.stargazers_count,
    license: repositoryData.license?.spdx_id ?? null,
    contributorCount: contributors.length,
    downloadUrl: repositoryData.html_url,
    createdAt: repositoryData.created_at,
    updatedAt: repositoryData.updated_at,
    htmlUrl: repositoryData.html_url,
    owner: {
      login: repositoryData.owner.login,
      avatarUrl: repositoryData.owner.avatar_url,
    },
    release: release
      ? {
          tag: release.tag_name,
          publishedAt: release.published_at ?? release.created_at,
          url: release.html_url,
        }
      : null,
    contributors: contributors.map(contributor => ({
      login: contributor.login,
      avatarUrl: contributor.avatar_url,
      url: contributor.html_url,
    })),
  }
}

export async function synchronizeGitHubRepositoryContent(
  fullName: string,
  config: GitHubContentSyncConfig,
  fetcher: Fetcher = fetch,
) {
  const source = validateRepositoryName(fullName)
  const targetRepository = `${source.owner}/${source.repository}`.toLowerCase()
  const files = await getPluginFiles(config, targetRepository, fetcher)

  if (!files.length) {
    return { status: 'ignored' as const, updatedFiles: [] as string[] }
  }

  const metadata = await getMetadata(source.owner, source.repository, config.token, fetcher)
  const updatedFiles: string[] = []

  for (const file of files) {
    const content = updateFrontmatter(file.markdown, metadata)
    if (content === file.markdown) continue

    const contentUrl = githubApiUrl(
      config.owner,
      config.repository,
      `contents/${file.path.split('/').map(encodeURIComponent).join('/')}`,
    )
    const response = await fetcher(contentUrl, {
      method: 'PUT',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${config.token}`,
        'X-GitHub-Api-Version': githubApiVersion,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `chore(content): refresh GitHub metadata for ${fullName}`,
        content: encodeBase64(content),
        sha: file.sha,
        branch: config.branch,
      }),
    })

    if (!response.ok) {
      throw new Error(`GitHub content update failed with status ${response.status}`)
    }

    updatedFiles.push(file.path)
  }

  return {
    status: updatedFiles.length ? 'updated' as const : 'unchanged' as const,
    updatedFiles,
  }
}
