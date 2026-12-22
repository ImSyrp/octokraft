import type { RenderedAsset } from '../renderers/types.js'
import type { ProfileBlock, ProfileConfig } from '../schema/config.js'
import { escapeXml } from '../svg/primitives.js'

export interface RenderedBlockResult {
  block: ProfileBlock
  assets: RenderedAsset[]
}

function normalizeDir(dir: string): string {
  return dir.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')
}

function pictureMarkup(assetsDir: string, asset: RenderedAsset, widthAttr = '100%'): string {
  const base = `${normalizeDir(assetsDir)}/${asset.filenameBase}`
  const sizeAttrs =
    widthAttr === '100%' ? 'width="100%"' : `width="${asset.width}" height="${asset.height}"`
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./${base}-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./${base}-light.svg" />
  <img src="./${base}-dark.svg" ${sizeAttrs} alt="${escapeXml(asset.alt)}" />
</picture>`
}

export function renderFeaturedProjectsReadmeSection(
  blockId: string,
  assetsDir: string,
  assets: RenderedAsset[],
  wrapWithMarkers: boolean,
): string {
  const rows: string[] = []
  for (let i = 0; i < assets.length; i += 2) {
    const pair = assets.slice(i, i + 2)
    const cells = pair.map((asset) => {
      const pic = pictureMarkup(assetsDir, asset, 'fixed')
      const content = asset.href ? `<a href="${escapeXml(asset.href)}">\n${pic}\n</a>` : pic
      return `<td width="50%" valign="top">\n${content}\n</td>`
    })
    rows.push(`<tr>\n${cells.join('\n')}\n</tr>`)
  }
  const table = `<table align="center" width="100%">\n${rows.join('\n')}\n</table>`
  if (!wrapWithMarkers) return table
  return `<!-- gps:block:${blockId}:start -->\n${table}\n<!-- gps:block:${blockId}:end -->`
}

export function renderReadmeMarkdown(
  config: ProfileConfig,
  renderedBlocks: RenderedBlockResult[],
): string {
  const sections: string[] = []
  const assetsDir = normalizeDir(config.meta.assetsDir)

  for (const { block, assets } of renderedBlocks) {
    if (!block.enabled || assets.length === 0) continue

    if (block.type === 'featured-projects') {
      sections.push(
        renderFeaturedProjectsReadmeSection(
          block.id,
          assetsDir,
          assets,
          block.source === 'github-auto',
        ),
      )
      continue
    }

    if (block.type === 'social-dock') {
      const badges = assets
        .map((asset) => {
          const pic = pictureMarkup(assetsDir, asset, 'fixed')
          return asset.href ? `<a href="${escapeXml(asset.href)}">${pic}</a>` : pic
        })
        .join('\n  ')
      const footer = block.footerNote?.trim()
        ? `\n  <p><sub>${escapeXml(block.footerNote.trim())}</sub></p>`
        : ''
      sections.push(`<div align="center">\n  <p>\n  ${badges}\n  </p>${footer}\n</div>`)
      continue
    }

    if (block.type === 'tech-stack' && block.layout === 'individual') {
      const icons = assets.map((asset) => pictureMarkup(assetsDir, asset, 'fixed')).join('\n  ')
      sections.push(`<div align="center">\n  <p>\n  ${icons}\n  </p>\n</div>`)
      continue
    }

    const pics = assets.map((asset) => pictureMarkup(assetsDir, asset, '100%')).join('\n\n')
    sections.push(`<div align="center">\n\n${pics}\n\n</div>`)
  }

  return `${sections.join('\n\n')}\n`
}
