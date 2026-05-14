export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(ta)
      return ok
    } catch {
      return false
    }
  }
}

export function openInNewTab(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer')
}

// Opens in a *named* tab — first call creates the tab, subsequent calls
// reuse it (URL just navigates inside it). Lets the user park the tab in a
// separate window for split-screen workflows.
const SHARE_TAB_NAME = 'auto-share-fb-target'

export function openInDedicatedTab(url: string): void {
  window.open(url, SHARE_TAB_NAME)
}

export function normalizeFbGroupUrl(input: string): string {
  const trimmed = input.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return 'https://www.facebook.com/groups/' + trimmed.replace(/^\/+/, '')
}

// Stable identifier for an FB group across URL variants. Compares the slug
// or numeric ID after /groups/ — ignores protocol, www vs m, trailing
// slashes, query strings, capitalization. Same group always yields the same
// key, so duplicates are caught even when URLs aren't byte-identical.
export function fbGroupKey(url: string): string {
  if (!url) return ''
  const m = url.match(/\/groups\/([^/?#]+)/i)
  if (m) {
    try {
      return decodeURIComponent(m[1]).toLowerCase()
    } catch {
      return m[1].toLowerCase()
    }
  }
  return url.toLowerCase().replace(/\/+$/, '')
}
