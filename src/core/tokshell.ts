/**
 * TokShell — Embeddable Vertical Video Feed
 * Copyright (c) 2026 Molehole Inc. / Run Atlas
 *
 * The core engine. Framework-agnostic. Works as a Web Component.
 * <tok-shell feed="/api/videos" theme="dark"></tok-shell>
 */

// ─── Types ───
export interface TokVideo {
  id: string
  src: string
  poster?: string
  caption?: string
  creator?: string
  creatorAvatar?: string
  category?: string
  categoryColor?: string
  likes?: number
  comments?: number
  shares?: number
  bookmarks?: number
  duration?: number
  meta?: Record<string, any>
  // Social feed source
  source?: 'custom' | 'tiktok' | 'instagram' | 'youtube' | 'facebook'
  sourceUrl?: string
}

export interface TokShellConfig {
  // Content
  videos?: TokVideo[]
  feedUrl?: string
  feedAdapter?: 'json' | 'tiktok' | 'instagram' | 'youtube' | 'rss'

  // Appearance
  theme?: 'dark' | 'light' | 'glass' | 'custom'
  accentColor?: string
  borderRadius?: number
  width?: string | number
  height?: string | number
  position?: 'inline' | 'sidebar-right' | 'sidebar-left' | 'overlay' | 'fullscreen'
  backgroundEffect?: 'none' | 'honeycomb' | 'particles' | 'mesh-gradient' | 'aurora'
  backgroundOpacity?: number

  // Features (Community)
  autoplay?: boolean
  muted?: boolean
  loop?: boolean
  scrollSnap?: boolean
  likeButton?: boolean
  shareButton?: boolean
  commentButton?: boolean
  bookmarkButton?: boolean
  progressBar?: boolean
  categoryBadge?: boolean
  creatorInfo?: boolean
  keyboardNav?: boolean
  swipeGestures?: boolean
  playPauseOnTap?: boolean

  // Features (Pro)
  analyticsOverlay?: boolean
  adSlots?: { every: number; renderer: (index: number) => HTMLElement }
  monetization?: { tipJar?: boolean; subscribeCta?: boolean }
  pictureInPicture?: boolean
  infiniteScroll?: boolean
  lazyLoadDistance?: number
  preloadCount?: number
  maxVideos?: number

  // Callbacks
  onVideoChange?: (video: TokVideo, index: number) => void
  onLike?: (video: TokVideo) => void
  onBookmark?: (video: TokVideo) => void
  onShare?: (video: TokVideo, method: string) => void
  onComment?: (video: TokVideo, text: string) => void
  onVideoEnd?: (video: TokVideo) => void
  onError?: (error: Error) => void

  // Branding
  brandLogo?: string
  brandName?: string
  poweredBy?: boolean // true for community, false for pro
}

// ─── Default Config ───
const DEFAULTS: TokShellConfig = {
  theme: 'dark',
  accentColor: '#ff2d55',
  borderRadius: 16,
  width: 360,
  height: '100%',
  position: 'inline',
  backgroundEffect: 'none',
  backgroundOpacity: 0.5,
  autoplay: true,
  muted: true,
  loop: true,
  scrollSnap: true,
  likeButton: true,
  shareButton: true,
  commentButton: true,
  bookmarkButton: true,
  progressBar: true,
  categoryBadge: true,
  creatorInfo: true,
  keyboardNav: true,
  swipeGestures: true,
  playPauseOnTap: true,
  infiniteScroll: false,
  lazyLoadDistance: 2,
  preloadCount: 3,
  maxVideos: 0,
  poweredBy: true,
}

// ─── SVG Icons ───
const ICONS = {
  heart: '<svg viewBox="0 0 24 24"><path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3z"/></svg>',
  heartOutline: '<svg viewBox="0 0 24 24"><path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/></svg>',
  comment: '<svg viewBox="0 0 24 24"><path d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18z"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24"><path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/></svg>',
  bookmarkOutline: '<svg viewBox="0 0 24 24"><path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>',
}

// ─── Utility ───
function fmtNum(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K'
  return n.toString()
}

function mergeConfig(user: Partial<TokShellConfig>): TokShellConfig {
  return { ...DEFAULTS, ...user }
}

// ─── Core Engine ───
export class TokShellEngine {
  private config: TokShellConfig
  private container: HTMLElement
  private shadow: ShadowRoot
  private feed!: HTMLElement
  private videos: TokVideo[] = []
  private currentIndex = 0
  private userInteracted = false
  private observer!: IntersectionObserver
  private likedSet = new Set<string>()
  private bookmarkedSet = new Set<string>()

  constructor(container: HTMLElement, config: Partial<TokShellConfig> = {}) {
    this.config = mergeConfig(config)
    this.container = container
    this.shadow = container.attachShadow({ mode: 'open' })
    this.videos = config.videos || []
  }

  async init(): Promise<void> {
    // Fetch feed if URL provided
    if (this.config.feedUrl && !this.videos.length) {
      await this.fetchFeed()
    }

    this.render()
    this.setupObserver()
    this.setupListeners()
  }

  private async fetchFeed(): Promise<void> {
    try {
      const resp = await fetch(this.config.feedUrl!)
      const data = await resp.json()
      this.videos = Array.isArray(data) ? data : data.videos || data.items || []
    } catch (err) {
      this.config.onError?.(err as Error)
    }
  }

  setVideos(videos: TokVideo[]): void {
    this.videos = videos
    this.render()
    this.setupObserver()
  }

  appendVideos(videos: TokVideo[]): void {
    this.videos.push(...videos)
    videos.forEach((v, i) => this.renderCard(v, this.videos.length - videos.length + i))
    this.observeNewCards()
  }

  private render(): void {
    const c = this.config
    this.shadow.innerHTML = `
      <style>${this.getStyles()}</style>
      <div class="tokshell-root tokshell-theme-${c.theme}">
        ${c.backgroundEffect !== 'none' ? this.renderBackground() : ''}
        <div class="tokshell-trough">
          ${c.progressBar ? '<div class="tokshell-progress"><div class="tokshell-progress-fill"></div></div>' : ''}
          <div class="tokshell-feed"></div>
          ${c.poweredBy ? '<div class="tokshell-powered">Powered by TokShell</div>' : ''}
        </div>
      </div>
    `

    this.feed = this.shadow.querySelector('.tokshell-feed')!
    this.videos.forEach((v, i) => this.renderCard(v, i))
  }

  private renderCard(video: TokVideo, index: number): void {
    const c = this.config
    const card = document.createElement('div')
    card.className = 'tokshell-card'
    card.dataset.index = String(index)

    card.innerHTML = `
      <video
        src="${video.src}"
        ${video.poster ? `poster="${video.poster}"` : ''}
        ${c.loop ? 'loop' : ''}
        ${c.muted ? 'muted' : ''}
        playsinline
        preload="auto"
      ></video>
      <div class="tokshell-play-indicator">${ICONS.play}</div>
      <div class="tokshell-overlay">
        ${c.categoryBadge && video.category ? `
          <div class="tokshell-badge" style="background:${video.categoryColor || c.accentColor}">${video.category}</div>
        ` : ''}
        <div class="tokshell-info">
          ${c.creatorInfo && video.creator ? `<div class="tokshell-creator">${video.creator}</div>` : ''}
          ${video.caption ? `<div class="tokshell-caption">${video.caption}</div>` : ''}
        </div>
        <div class="tokshell-actions">
          ${c.likeButton ? `
            <button class="tokshell-action tokshell-like" data-index="${index}">
              <div class="tokshell-action-icon">${ICONS.heartOutline}</div>
              <span class="tokshell-count">${fmtNum(video.likes || 0)}</span>
            </button>
          ` : ''}
          ${c.commentButton ? `
            <button class="tokshell-action tokshell-comment-btn" data-index="${index}">
              <div class="tokshell-action-icon">${ICONS.comment}</div>
              <span class="tokshell-count">${fmtNum(video.comments || 0)}</span>
            </button>
          ` : ''}
          ${c.bookmarkButton ? `
            <button class="tokshell-action tokshell-bookmark" data-index="${index}">
              <div class="tokshell-action-icon">${ICONS.bookmarkOutline}</div>
              <span class="tokshell-count">${fmtNum(video.bookmarks || 0)}</span>
            </button>
          ` : ''}
          ${c.shareButton ? `
            <button class="tokshell-action tokshell-share" data-index="${index}">
              <div class="tokshell-action-icon">${ICONS.share}</div>
              <span class="tokshell-count">${fmtNum(video.shares || 0)}</span>
            </button>
          ` : ''}
        </div>
      </div>
    `

    this.feed.appendChild(card)
  }

  private renderBackground(): string {
    if (this.config.backgroundEffect === 'honeycomb') {
      return `<div class="tokshell-bg-honeycomb"></div>`
    }
    return ''
  }

  private setupObserver(): void {
    if (this.observer) this.observer.disconnect()

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const video = entry.target.querySelector('video') as HTMLVideoElement
        if (!video) return

        if (entry.isIntersecting) {
          video.play().catch(() => {})
          if (this.userInteracted) video.muted = false
          this.currentIndex = parseInt((entry.target as HTMLElement).dataset.index || '0')
          this.updateProgress()
          this.config.onVideoChange?.(this.videos[this.currentIndex], this.currentIndex)
        } else {
          video.pause()
        }
      })
    }, { threshold: 0.6, root: this.feed })

    this.shadow.querySelectorAll('.tokshell-card').forEach(card => this.observer.observe(card))
  }

  private observeNewCards(): void {
    const cards = this.shadow.querySelectorAll('.tokshell-card')
    const lastCards = Array.from(cards).slice(-10)
    lastCards.forEach(card => this.observer.observe(card))
  }

  private updateProgress(): void {
    const fill = this.shadow.querySelector('.tokshell-progress-fill') as HTMLElement
    if (fill) {
      fill.style.width = `${((this.currentIndex + 1) / this.videos.length) * 100}%`
    }
  }

  private setupListeners(): void {
    // Tap to play/pause + unmute
    this.feed.addEventListener('click', (e) => {
      const target = e.target as HTMLElement
      if (target.closest('.tokshell-action')) return

      const card = target.closest('.tokshell-card') as HTMLElement
      if (!card) return

      this.userInteracted = true
      const video = card.querySelector('video') as HTMLVideoElement
      video.muted = false

      const indicator = card.querySelector('.tokshell-play-indicator') as HTMLElement
      if (video.paused) {
        video.play()
        if (indicator) indicator.innerHTML = ICONS.play
      } else {
        video.pause()
        if (indicator) indicator.innerHTML = ICONS.pause
      }

      if (indicator) {
        indicator.classList.remove('flash')
        void indicator.offsetWidth
        indicator.classList.add('flash')
        setTimeout(() => indicator.classList.remove('flash'), 400)
      }
    })

    // Like
    this.shadow.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('.tokshell-like') as HTMLElement
      if (!btn) return
      e.stopPropagation()
      const idx = parseInt(btn.dataset.index || '0')
      const video = this.videos[idx]
      const isLiked = this.likedSet.has(video.id)

      if (isLiked) this.likedSet.delete(video.id)
      else this.likedSet.add(video.id)

      btn.classList.toggle('active', !isLiked)
      btn.querySelector('.tokshell-action-icon')!.innerHTML = !isLiked ? ICONS.heart : ICONS.heartOutline
      btn.querySelector('.tokshell-count')!.textContent = fmtNum((video.likes || 0) + (!isLiked ? 1 : 0))
      this.config.onLike?.(video)
    })

    // Bookmark
    this.shadow.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('.tokshell-bookmark') as HTMLElement
      if (!btn) return
      e.stopPropagation()
      const idx = parseInt(btn.dataset.index || '0')
      const video = this.videos[idx]
      const isBookmarked = this.bookmarkedSet.has(video.id)

      if (isBookmarked) this.bookmarkedSet.delete(video.id)
      else this.bookmarkedSet.add(video.id)

      btn.classList.toggle('active', !isBookmarked)
      btn.querySelector('.tokshell-action-icon')!.innerHTML = !isBookmarked ? ICONS.bookmark : ICONS.bookmarkOutline
      btn.querySelector('.tokshell-count')!.textContent = fmtNum((video.bookmarks || 0) + (!isBookmarked ? 1 : 0))
      this.config.onBookmark?.(video)
    })

    // Share
    this.shadow.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('.tokshell-share') as HTMLElement
      if (!btn) return
      e.stopPropagation()
      const video = this.videos[this.currentIndex]
      if (navigator.share) {
        navigator.share({ title: video.caption, url: video.sourceUrl || window.location.href })
      }
      this.config.onShare?.(video, 'native')
    })

    // Keyboard
    if (this.config.keyboardNav) {
      document.addEventListener('keydown', (e) => {
        const cards = this.shadow.querySelectorAll('.tokshell-card')
        if (e.key === 'ArrowDown' || e.key === 'j') {
          e.preventDefault()
          const next = Math.min(this.currentIndex + 1, cards.length - 1)
          cards[next].scrollIntoView({ behavior: 'smooth' })
        } else if (e.key === 'ArrowUp' || e.key === 'k') {
          e.preventDefault()
          const prev = Math.max(this.currentIndex - 1, 0)
          cards[prev].scrollIntoView({ behavior: 'smooth' })
        } else if (e.key === 'm') {
          const video = cards[this.currentIndex]?.querySelector('video') as HTMLVideoElement
          if (video) { video.muted = !video.muted; this.userInteracted = true }
        }
      })
    }

    // First interaction unmute
    document.addEventListener('click', () => {
      if (!this.userInteracted) {
        this.userInteracted = true
        const video = this.shadow.querySelectorAll('.tokshell-card')[this.currentIndex]?.querySelector('video') as HTMLVideoElement
        if (video) video.muted = false
      }
    }, { once: true })
  }

  // Public API
  getCurrentVideo(): TokVideo { return this.videos[this.currentIndex] }
  getCurrentIndex(): number { return this.currentIndex }
  getBookmarks(): TokVideo[] { return this.videos.filter(v => this.bookmarkedSet.has(v.id)) }
  getLikes(): TokVideo[] { return this.videos.filter(v => this.likedSet.has(v.id)) }

  goTo(index: number): void {
    const cards = this.shadow.querySelectorAll('.tokshell-card')
    if (cards[index]) cards[index].scrollIntoView({ behavior: 'smooth' })
  }

  next(): void { this.goTo(this.currentIndex + 1) }
  prev(): void { this.goTo(this.currentIndex - 1) }

  destroy(): void {
    this.observer?.disconnect()
    this.shadow.innerHTML = ''
  }

  private getStyles(): string {
    const c = this.config
    const accent = c.accentColor || '#ff2d55'

    return `
      :host { display:block; width:${typeof c.width === 'number' ? c.width + 'px' : c.width}; height:${typeof c.height === 'number' ? c.height + 'px' : c.height}; }
      * { margin:0; padding:0; box-sizing:border-box; }

      .tokshell-root {
        width:100%; height:100%; position:relative; overflow:hidden;
        font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
        border-radius:${c.borderRadius}px;
      }
      .tokshell-theme-dark .tokshell-root, .tokshell-theme-dark { background:#000; color:#fff; }
      .tokshell-theme-light .tokshell-root, .tokshell-theme-light { background:#fff; color:#000; }
      .tokshell-theme-glass .tokshell-root, .tokshell-theme-glass { background:rgba(0,0,0,0.5); backdrop-filter:blur(20px); color:#fff; }

      .tokshell-trough { position:relative; width:100%; height:100%; display:flex; flex-direction:column; z-index:1; }

      .tokshell-feed {
        flex:1; overflow-y:scroll; scroll-snap-type:y mandatory;
        -webkit-overflow-scrolling:touch; scrollbar-width:none;
      }
      .tokshell-feed::-webkit-scrollbar { display:none; }

      .tokshell-card {
        height:100%; min-height:100%; scroll-snap-align:start;
        position:relative; background:#000; overflow:hidden;
      }
      .tokshell-card video { width:100%; height:100%; object-fit:cover; display:block; }

      .tokshell-play-indicator {
        position:absolute; top:50%; left:50%;
        transform:translate(-50%,-50%) scale(0);
        width:56px; height:56px; border-radius:50%;
        background:rgba(0,0,0,0.45); backdrop-filter:blur(6px);
        display:flex; align-items:center; justify-content:center;
        pointer-events:none; opacity:0;
        transition:transform 0.15s ease, opacity 0.3s ease;
      }
      .tokshell-play-indicator.flash { transform:translate(-50%,-50%) scale(1); opacity:1; }
      .tokshell-play-indicator svg { width:24px; height:24px; fill:#fff; }

      .tokshell-overlay {
        position:absolute; inset:0;
        display:flex; flex-direction:column; justify-content:flex-end;
        background:linear-gradient(transparent 45%, rgba(0,0,0,0.85) 100%);
        pointer-events:none;
      }

      .tokshell-badge {
        position:absolute; top:12px; left:10px;
        padding:3px 10px; border-radius:4px;
        font-size:9px; font-weight:700; color:#fff;
        letter-spacing:0.5px; text-transform:uppercase;
        pointer-events:auto;
      }

      .tokshell-info { padding:0 50px 16px 12px; }
      .tokshell-creator { font-size:13px; font-weight:700; margin-bottom:3px; text-shadow:0 1px 3px rgba(0,0,0,0.6); }
      .tokshell-caption { font-size:12px; color:#ccc; line-height:1.35; text-shadow:0 1px 3px rgba(0,0,0,0.6); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }

      .tokshell-actions {
        position:absolute; right:8px; bottom:70px;
        display:flex; flex-direction:column; gap:14px;
        pointer-events:auto; z-index:5;
      }
      .tokshell-action {
        display:flex; flex-direction:column; align-items:center; gap:2px;
        background:none; border:none; color:#fff; cursor:pointer; padding:0;
      }
      .tokshell-action-icon {
        width:38px; height:38px; border-radius:50%;
        background:rgba(255,255,255,0.08); backdrop-filter:blur(6px);
        display:flex; align-items:center; justify-content:center;
        transition:all 0.2s;
      }
      .tokshell-action-icon svg { width:18px; height:18px; fill:#fff; transition:fill 0.2s; }
      .tokshell-action-icon:hover { background:rgba(255,255,255,0.15); transform:scale(1.08); }
      .tokshell-count { font-size:9px; font-weight:600; opacity:0.85; }

      .tokshell-like.active .tokshell-action-icon { background:rgba(255,45,85,0.25); }
      .tokshell-like.active .tokshell-action-icon svg { fill:${accent}; }
      .tokshell-bookmark.active .tokshell-action-icon { background:rgba(255,200,50,0.2); }
      .tokshell-bookmark.active .tokshell-action-icon svg { fill:#ffc832; }

      .tokshell-progress { position:absolute; top:0; left:0; right:0; height:2px; z-index:10; pointer-events:none; }
      .tokshell-progress-fill { height:100%; background:${accent}; transition:width 0.3s; width:0; }

      .tokshell-powered {
        position:absolute; bottom:4px; left:50%; transform:translateX(-50%);
        font-size:8px; color:rgba(255,255,255,0.15);
        letter-spacing:1px; text-transform:uppercase; z-index:10;
      }
    `
  }
}


// ─── Web Component Registration ───
export class TokShellElement extends HTMLElement {
  private engine?: TokShellEngine

  static get observedAttributes() {
    return ['feed', 'theme', 'accent', 'width', 'height', 'position']
  }

  connectedCallback() {
    const config: Partial<TokShellConfig> = {
      feedUrl: this.getAttribute('feed') || undefined,
      theme: (this.getAttribute('theme') as any) || 'dark',
      accentColor: this.getAttribute('accent') || undefined,
      width: this.getAttribute('width') || 360,
      height: this.getAttribute('height') || '100%',
      position: (this.getAttribute('position') as any) || 'inline',
    }

    // Parse videos from child <script type="application/json">
    const jsonScript = this.querySelector('script[type="application/json"]')
    if (jsonScript) {
      try {
        config.videos = JSON.parse(jsonScript.textContent || '[]')
      } catch (e) { /* ignore */ }
    }

    this.engine = new TokShellEngine(this, config)
    this.engine.init()
  }

  disconnectedCallback() {
    this.engine?.destroy()
  }

  // Public API pass-through
  get api() { return this.engine }
}

// Auto-register if not already defined
if (typeof customElements !== 'undefined' && !customElements.get('tok-shell')) {
  customElements.define('tok-shell', TokShellElement)
}

// ─── Factory Function ───
export function createTokShell(
  element: string | HTMLElement,
  config: Partial<TokShellConfig> = {}
): TokShellEngine {
  const container = typeof element === 'string' ? document.querySelector(element) as HTMLElement : element
  if (!container) throw new Error(`TokShell: Element not found: ${element}`)

  const engine = new TokShellEngine(container, config)
  engine.init()
  return engine
}

// ─── Default Export ───
export default { createTokShell, TokShellEngine, TokShellElement }
