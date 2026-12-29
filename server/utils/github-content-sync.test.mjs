import assert from 'node:assert/strict'
import test from 'node:test'
import { synchronizeGitHubRepositoryContent } from './github-content-sync.ts'

const config = {
  token: 'test-token',
  owner: 'catalog',
  repository: 'site',
  branch: 'development',
}

function encodeBase64(value) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(value)))
}

function decodeBase64(value) {
  const bytes = Uint8Array.from(atob(value), character => character.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status })
}

test('updates matching localized plugin files from GitHub and is idempotent', async () => {
  const paths = [
    'content/en/plugins/alfresco-ecm.md',
    'content/pt-BR/plugins/alfresco-ecm.md',
    'content/en/plugins/other-project.md',
  ]
  const files = new Map(paths.map((path, index) => [
    path,
    {
      sha: `sha-${index}`,
      markdown: `---\ntitle: ${path}\nrepository: https://github.com/ambientelivre/${path.includes('other') ? 'other-project' : 'alfresco-ecm'}\ngithub:\n  stars: 2\n  owner:\n    login: old-owner\n---\nLocalized body ${path}\n`,
    },
  ]))
  const updates = []
  let metadataRequests = 0
  let latestRelease

  const fetcher = async (input, init) => {
    const url = new URL(String(input))
    const path = decodeURIComponent(url.pathname)

    assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer test-token')
    assert.equal(new Headers(init?.headers).get('x-github-api-version'), '2026-03-10')

    if (path.endsWith('/git/trees/development')) {
      return jsonResponse({ truncated: false, tree: paths.map(path => ({ path, type: 'blob' })) })
    }

    if (path.includes('/contents/')) {
      const filePath = path.slice(path.indexOf('/contents/') + '/contents/'.length)
      const file = files.get(filePath)
      assert.ok(file, `Unexpected content path: ${filePath}`)

      if (init?.method === 'PUT') {
        const request = JSON.parse(String(init.body))
        assert.equal(request.sha, file.sha)
        file.markdown = decodeBase64(request.content)
        file.sha = `updated-${updates.length}`
        updates.push(filePath)
        return jsonResponse({ content: { path: filePath } })
      }

      return jsonResponse({
        path: filePath,
        sha: file.sha,
        content: encodeBase64(file.markdown),
      })
    }

    if (path === '/repos/ambientelivre/alfresco-ecm') {
      metadataRequests++
      return jsonResponse({
        full_name: 'ambientelivre/alfresco-ecm',
        html_url: 'https://github.com/ambientelivre/alfresco-ecm',
        stargazers_count: 42,
        license: { spdx_id: 'Apache-2.0' },
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2026-12-01T00:00:00Z',
        owner: { login: 'ambientelivre', avatar_url: 'https://example.test/avatar.png' },
      })
    }

    if (path.endsWith('/releases/latest')) {
      return latestRelease ? jsonResponse(latestRelease) : jsonResponse({}, 404)
    }

    if (path.endsWith('/contributors')) {
      return jsonResponse([{
        login: 'maintainer',
        avatar_url: 'https://example.test/maintainer.png',
        html_url: 'https://github.com/maintainer',
      }])
    }

    throw new Error(`Unexpected GitHub API request: ${url}`)
  }

  const firstRun = await synchronizeGitHubRepositoryContent(
    'ambientelivre/alfresco-ecm',
    config,
    fetcher,
  )

  assert.equal(firstRun.status, 'updated')
  assert.deepEqual(firstRun.updatedFiles, paths.slice(0, 2))
  assert.equal(updates.length, 2)
  assert.match(files.get(paths[0]).markdown, /stars: 42/)
  assert.match(files.get(paths[0]).markdown, /release: null/)
  assert.match(files.get(paths[0]).markdown, /Localized body content\/en\/plugins\/alfresco-ecm\.md/)
  assert.match(files.get(paths[2]).markdown, /stars: 2/)

  const secondRun = await synchronizeGitHubRepositoryContent(
    'ambientelivre/alfresco-ecm',
    config,
    fetcher,
  )

  assert.equal(secondRun.status, 'unchanged')
  assert.deepEqual(secondRun.updatedFiles, [])
  assert.equal(updates.length, 2)
  assert.equal(metadataRequests, 2)

  latestRelease = {
    tag_name: 'v1.3.0',
    published_at: '2026-12-10T10:00:00Z',
    created_at: '2026-12-09T10:00:00Z',
    html_url: 'https://github.com/ambientelivre/alfresco-ecm/releases/tag/v1.3.0',
  }

  const releaseRun = await synchronizeGitHubRepositoryContent(
    'ambientelivre/alfresco-ecm',
    config,
    fetcher,
  )

  assert.equal(releaseRun.status, 'updated')
  assert.equal(updates.length, 4)
  assert.match(files.get(paths[0]).markdown, /tag: v1\.3\.0/)
  assert.match(files.get(paths[0]).markdown, /publishedAt: 2026-12-10T10:00:00Z/)
  assert.equal(metadataRequests, 3)
})

test('ignores a GitHub repository not declared by any plugin document', async () => {
  const fetcher = async (input) => {
    assert.match(String(input), /\/git\/trees\/development\?recursive=1$/)
    return jsonResponse({ truncated: false, tree: [] })
  }

  const result = await synchronizeGitHubRepositoryContent(
    'ambientelivre/unlisted-repository',
    config,
    fetcher,
  )

  assert.deepEqual(result, { status: 'ignored', updatedFiles: [] })
})
