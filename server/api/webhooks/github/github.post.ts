interface GitHubWebhookPayload {
  action?: string
  repository?: {
    full_name?: string
  }
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)

  if (!config.webhook.github.secretKey) {
    throw createError({ statusCode: 500, statusMessage: 'GitHub webhook secret is not configured' })
  }

  if (!await isValidGitHubWebhook(event)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid GitHub webhook signature' })
  }

  const eventName = getHeader(event, 'x-github-event')
  const payload = await readBody<GitHubWebhookPayload>(event)
  const shouldSynchronize = eventName === 'push'
    || (eventName === 'release' && payload.action === 'published')

  if (!shouldSynchronize || !payload.repository?.full_name) {
    return { status: 'ignored', reason: 'unsupported_event' }
  }

  const targetRepository = `${config.githubContent.owner}/${config.githubContent.repository}`

  if (payload.repository.full_name.toLowerCase() === targetRepository.toLowerCase()) {
    return { status: 'ignored', reason: 'content_repository_event' }
  }

  if (!config.webhook.github.token) {
    throw createError({ statusCode: 500, statusMessage: 'GitHub API token is not configured' })
  }

  const result = await synchronizeGitHubRepositoryContent(
    payload.repository.full_name,
    {
      token: config.webhook.github.token,
      owner: config.githubContent.owner,
      repository: config.githubContent.repository,
      branch: config.githubContent.branch,
    },
  )

  return { status: result.status, repository: payload.repository.full_name, updatedFiles: result.updatedFiles }
})
