import { describe, expect, it } from 'vitest'
import type { ProfileConfig } from '../../schema/config.js'
import { STARTER_TEMPLATES } from '../../templates/index.js'
import { renderProfileBundle } from '../bundle.js'
import { renderWorkflowYaml } from '../workflow.js'

describe('export engine', () => {
  it('generates picture dark/light pairs and clickable github-auto marker blocks in README', () => {
    const base = STARTER_TEMPLATES[1]!.config
    const config: ProfileConfig = {
      ...base,
      blocks: base.blocks.map((b) =>
        b.type === 'featured-projects' ? { ...b, source: 'github-auto' as const } : b,
      ),
    }
    const bundle = renderProfileBundle(config)
    expect(bundle.readme).toContain('<picture>')
    expect(bundle.readme).toContain('prefers-color-scheme: dark')
    expect(bundle.readme).toContain('prefers-color-scheme: light')
    expect(bundle.readme).toContain('<!-- gps:block:projects-main:start -->')
    expect(bundle.readme).toContain('<!-- gps:block:projects-main:end -->')
    expect(bundle.readme).toContain('<a href="https://')
    expect(bundle.workflow).toContain('uses: ImSyrp/github-profile-studio@v1')
  })

  it('includes Platane/snk only when an enabled streak-snake block has showSnake true', () => {
    const withSnake = STARTER_TEMPLATES[0]!.config
    expect(renderWorkflowYaml(withSnake)).toContain('Platane/snk/svg-only@v3')

    const withoutSnake: ProfileConfig = {
      ...withSnake,
      blocks: withSnake.blocks.map((b) =>
        b.type === 'streak-snake' ? { ...b, showSnake: false } : b,
      ),
    }
    const wf = renderWorkflowYaml(withoutSnake)
    expect(wf).not.toBeNull()
    expect(wf).not.toContain('Platane/snk')
  })

  it('returns null workflow when only static blocks are enabled', () => {
    const staticOnly: ProfileConfig = {
      ...STARTER_TEMPLATES[2]!.config,
      blocks: STARTER_TEMPLATES[2]!.config.blocks.filter(
        (b) => b.type === 'hero' || b.type === 'divider' || b.type === 'social-dock',
      ),
    }
    expect(renderWorkflowYaml(staticOnly)).toBeNull()
  })
})
