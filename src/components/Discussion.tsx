import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, MessageSquare, Send, WifiOff } from 'lucide-react'
import { site } from '../data/site'
import { Section, SectionHeading } from './ui'

interface Comment {
  id: string
  p: string | null
  n: string
  m: string
  r: number
  a: boolean
  t: number
  v: number
}

interface PostInput {
  p: string | null
  n: string
  m: string
  r: number
  a: boolean
}

type VoteMap = Record<string, number>
type Sort = 'best' | 'new' | 'old'

interface DiscussionDb {
  list(): Promise<Comment[]>
  add(input: PostInput): Promise<string>
  vote(id: string, value: number, previous: number): Promise<void>
  remove(id: string): Promise<void>
}

const THREAD_KEY = 'pwl-thread-v2'
const VOTE_KEY = 'pwl-votes-v2'
const VOTER_KEY = 'pwl-voter'

function randomId() {
  try {
    const bytes = new Uint8Array(12)
    crypto.getRandomValues(bytes)
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  } catch {
    return Math.random().toString(36).slice(2) + Date.now().toString(36)
  }
}

function ago(time: number) {
  const minutes = Math.max(1, Math.round((Date.now() - time) / 60000))
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  return `${Math.round(hours / 24)} d ago`
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}

function getVoter() {
  let voter = localStorage.getItem(VOTER_KEY)
  if (!voter || voter.length < 8) {
    voter = randomId()
    localStorage.setItem(VOTER_KEY, voter)
  }
  return voter
}

function seedComments(): Comment[] {
  const now = Date.now()
  const hour = 3600_000
  return [
    { id: 'a1', p: null, n: 'Sample visitor', m: 'Clean layout and the 3D viewer is a great touch. (example comment)', r: 5, a: false, t: now - 52 * hour, v: 4 },
    { id: 'a2', p: 'a1', n: 'Pukar', m: 'Thanks! More models are coming soon. (example reply)', r: 0, a: true, t: now - 40 * hour, v: 2 },
    { id: 'a3', p: 'a2', n: '', m: 'Looking forward to it. (example reply)', r: 0, a: false, t: now - 30 * hour, v: 1 },
    { id: 'b1', p: null, n: '', m: 'Would love to see more process shots. (example comment)', r: 4, a: false, t: now - 20 * hour, v: 2 },
    { id: 'b2', p: 'b1', n: 'Pukar', m: 'Noted, breakdowns are on the way. (example reply)', r: 0, a: true, t: now - 10 * hour, v: 1 },
  ]
}

function createLocalDb(): DiscussionDb {
  let items: Comment[] | null = null
  const load = () => {
    if (items) return
    const stored = readJson<Comment[] | null>(THREAD_KEY, null)
    items = Array.isArray(stored) ? stored : seedComments()
  }
  return {
    async list() {
      load()
      return (items ?? []).map((comment) => ({ ...comment }))
    },
    async add(input) {
      load()
      const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
      items = [...(items ?? []), { id, p: input.p, n: input.n, m: input.m, r: input.r, a: input.a, t: Date.now(), v: 0 }]
      localStorage.setItem(THREAD_KEY, JSON.stringify(items))
      return id
    },
    async vote(id, value, previous) {
      load()
      const comment = (items ?? []).find((item) => item.id === id)
      if (comment) {
        comment.v += value - previous
        localStorage.setItem(THREAD_KEY, JSON.stringify(items))
      }
    },
    async remove() {},
  }
}

function createRemoteDb(client: SupabaseClient): DiscussionDb {
  return {
    async list() {
      const { data, error } = await client.from('comments_public').select('*').order('created_at', { ascending: true }).limit(1000)
      if (error) throw error
      return (data ?? []).map((row) => ({
        id: String(row.id),
        p: (row.parent_id as string | null) ?? null,
        n: String(row.author ?? ''),
        m: String(row.body ?? ''),
        r: Number(row.rating ?? 0),
        a: Boolean(row.is_artist),
        t: Date.parse(String(row.created_at)),
        v: Number(row.score ?? 0),
      }))
    },
    async add(input) {
      if (input.a) {
        const { data, error } = await client
          .from('comments')
          .insert({ parent_id: input.p, author: 'Pukar', body: input.m, rating: 0, is_artist: true })
          .select('id')
          .single()
        if (error) throw error
        return String(data.id)
      }
      const { data, error } = await client.rpc('post_comment', {
        p_parent: input.p,
        p_author: input.n,
        p_body: input.m,
        p_rating: input.r,
      })
      if (error) throw error
      return String(data)
    },
    async vote(id, value) {
      const { error } = await client.rpc('vote_comment', { p_comment: id, p_voter: getVoter(), p_value: value })
      if (error) throw error
    },
    async remove(id) {
      const { error } = await client.from('comments').delete().eq('id', id)
      if (error) throw error
    },
  }
}

function sortComments(comments: Comment[], sort: Sort) {
  return comments.slice().sort((a, b) => {
    if (sort === 'new') return b.t - a.t
    if (sort === 'old') return a.t - b.t
    return b.v - a.v || b.t - a.t
  })
}

interface ThreadProps {
  comment: Comment
  all: Comment[]
  sort: Sort
  votes: VoteMap
  collapsed: Set<string>
  artist: boolean
  onVote: (id: string, value: number) => void
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onSubmit: (input: PostInput) => Promise<string>
}

function ThreadItem({ comment, all, sort, votes, collapsed, artist, onVote, onToggle, onDelete, onSubmit }: ThreadProps) {
  const [replyOpen, setReplyOpen] = useState(false)
  const [replyName, setReplyName] = useState('')
  const [replyText, setReplyText] = useState('')
  const [replyStatus, setReplyStatus] = useState('')
  const isCollapsed = collapsed.has(comment.id)
  const children = sortComments(all.filter((item) => item.p === comment.id), sort)
  const descendants = (id: string): number => all.filter((item) => item.p === id).reduce((total, item) => total + 1 + descendants(item.id), 0)

  const submitReply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const status = await onSubmit({ p: comment.id, n: replyName.trim().slice(0, 40), m: replyText.trim().slice(0, 500), r: 0, a: false })
    setReplyStatus(status)
    if (!status) {
      setReplyText('')
      setReplyOpen(false)
    }
  }

  return (
    <div className="border-l border-line pl-4 sm:pl-5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onToggle(comment.id)}
          className="grid h-5 w-5 place-items-center rounded border border-line font-mono text-[10px] text-muted hover:border-accent hover:text-accent"
          aria-label={isCollapsed ? 'Expand thread' : 'Collapse thread'}
        >
          {isCollapsed ? '+' : '–'}
        </button>
        <span className="text-sm font-semibold">{comment.n || 'Anonymous'}</span>
        {comment.a && <span className="border border-accent bg-accent/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-accent">Artist</span>}
        {comment.r > 0 && <span className="text-xs text-accent-soft">{'★'.repeat(comment.r)}{'☆'.repeat(5 - comment.r)}</span>}
        <span className="font-mono text-[10px] text-muted">{ago(comment.t)}</span>
        {isCollapsed && descendants(comment.id) > 0 && <span className="font-mono text-[10px] text-muted">({descendants(comment.id)} hidden)</span>}
      </div>

      {!isCollapsed && (
        <>
          <p className="mt-3 text-sm leading-6 text-paper/85">{comment.m}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onVote(comment.id, 1)}
              className={`grid h-7 w-7 place-items-center rounded border text-xs ${votes[comment.id] === 1 ? 'border-accent text-accent' : 'border-line text-muted hover:border-accent'}`}
              aria-label="Upvote"
              aria-pressed={votes[comment.id] === 1}
            >
              ▲
            </button>
            <span className="min-w-5 text-center font-mono text-xs text-paper">{comment.v}</span>
            <button
              type="button"
              onClick={() => onVote(comment.id, -1)}
              className={`grid h-7 w-7 place-items-center rounded border text-xs ${votes[comment.id] === -1 ? 'border-accent text-accent' : 'border-line text-muted hover:border-accent'}`}
              aria-label="Downvote"
              aria-pressed={votes[comment.id] === -1}
            >
              ▼
            </button>
            <button type="button" onClick={() => setReplyOpen((value) => !value)} className="ml-2 font-mono text-[10px] uppercase tracking-widest text-muted hover:text-accent">
              {replyOpen ? 'Cancel' : 'Reply'}
            </button>
            {artist && (
              <button type="button" onClick={() => onDelete(comment.id)} className="font-mono text-[10px] uppercase tracking-widest text-muted hover:text-accent">
                Delete
              </button>
            )}
          </div>

          {replyOpen && (
            <form onSubmit={submitReply} className="mt-4 space-y-2 border border-line bg-ink p-3">
              <input value={replyName} onChange={(event) => setReplyName(event.target.value)} placeholder="Name (optional)" maxLength={40} className="field py-2 text-xs" />
              <textarea value={replyText} onChange={(event) => setReplyText(event.target.value)} placeholder="Write a reply" maxLength={500} className="field min-h-20 py-2 text-xs" />
              <div className="flex items-center gap-3">
                <button type="submit" className="inline-flex items-center gap-1.5 bg-accent px-3 py-1.5 text-xs font-semibold text-ink">
                  Reply <Send size={11} />
                </button>
                <span className="text-[11px] text-muted" role="status">{replyStatus}</span>
              </div>
            </form>
          )}

          {children.length > 0 && (
            <div className="mt-5 space-y-5">
              {children.map((child) => (
                <ThreadItem
                  key={child.id}
                  comment={child}
                  all={all}
                  sort={sort}
                  votes={votes}
                  collapsed={collapsed}
                  artist={artist}
                  onVote={onVote}
                  onToggle={onToggle}
                  onDelete={onDelete}
                  onSubmit={onSubmit}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function Discussion() {
  const live = Boolean(site.supabase.url && site.supabase.anonKey)
  const supabase = useMemo(() => (live ? createClient(site.supabase.url, site.supabase.anonKey) : null), [live])
  const db = useMemo<DiscussionDb>(() => (supabase ? createRemoteDb(supabase) : createLocalDb()), [supabase])

  const [items, setItems] = useState<Comment[]>([])
  const [votes, setVotes] = useState<VoteMap>(() => readJson<VoteMap>(VOTE_KEY, {}))
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const [sort, setSort] = useState<Sort>('best')
  const [artist, setArtist] = useState(false)
  const [offline, setOffline] = useState(false)
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState('')
  const [rating, setRating] = useState(0)
  const [text, setText] = useState('')
  const [bot, setBot] = useState(false)
  const [asArtist, setAsArtist] = useState(false)
  const [status, setStatus] = useState('')
  const [authStatus, setAuthStatus] = useState('')
  const lastPost = useRef(0)

  const refresh = useCallback(async () => {
    try {
      setItems(await db.list())
      setOffline(false)
    } catch {
      setOffline(true)
    }
  }, [db])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    if (!supabase) return
    let mounted = true
    const check = async () => {
      const { data } = await supabase.auth.getSession()
      const email = data.session?.user.email?.toLowerCase()
      if (mounted) setArtist(Boolean(email && email === site.artistEmail.toLowerCase()))
    }
    void check()
    const { data } = supabase.auth.onAuthStateChange(() => void check())
    return () => {
      mounted = false
      data.subscription.unsubscribe()
    }
  }, [supabase])

  const submit = async (input: PostInput) => {
    if (!input.m) return 'Please write something first.'
    if (Date.now() - lastPost.current < 8000) return 'Please wait a few seconds between posts.'
    setBusy(true)
    try {
      const id = await db.add(input)
      lastPost.current = Date.now()
      try {
        await db.vote(id, 1, 0)
        setVotes((current) => {
          const next = { ...current, [id]: 1 }
          localStorage.setItem(VOTE_KEY, JSON.stringify(next))
          return next
        })
      } catch {
        /* vote is optional */
      }
      await refresh()
      return ''
    } catch {
      return 'Could not post right now. Please try again later.'
    } finally {
      setBusy(false)
    }
  }

  const postTop = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (bot) return
    const result = await submit({ p: null, n: name.trim().slice(0, 40), m: text.trim().slice(0, 500), r: rating, a: asArtist })
    setStatus(result || 'Posted.')
    if (!result) {
      setText('')
      setRating(0)
    }
  }

  const handleVote = async (id: string, value: number) => {
    const current = votes[id] ?? 0
    const next = current === value ? 0 : value
    try {
      await db.vote(id, next, current)
    } catch {
      return
    }
    setItems((currentItems) => currentItems.map((item) => (item.id === id ? { ...item, v: item.v + next - current } : item)))
    setVotes((currentVotes) => {
      const updated = { ...currentVotes }
      if (next) updated[id] = next
      else delete updated[id]
      localStorage.setItem(VOTE_KEY, JSON.stringify(updated))
      return updated
    })
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this comment and its replies?')) return
    try {
      await db.remove(id)
      await refresh()
    } catch {
      setStatus('Could not delete that comment.')
    }
  }

  const handleAuth = async () => {
    if (!supabase) return
    if (artist) {
      await supabase.auth.signOut()
      setArtist(false)
      setAuthStatus('Signed out.')
      return
    }
    const { error } = await supabase.auth.signInWithOtp({
      email: site.artistEmail,
      options: { shouldCreateUser: false, emailRedirectTo: window.location.href.split('#')[0] },
    })
    setAuthStatus(error ? 'Could not send the login link.' : 'Check your email for the login link.')
  }

  const roots = sortComments(items.filter((item) => item.p === null), sort)
  const reviews = items.filter((item) => item.r > 0 && item.p === null)
  const average = reviews.length ? (reviews.reduce((sum, item) => sum + item.r, 0) / reviews.length).toFixed(1) : null

  return (
    <Section id="discussion">
      <SectionHeading
        index="06"
        eyebrow="Discussion"
        title={
          <>
            Notes, questions & <span className="font-display italic text-accent">replies</span>
          </>
        }
        description="Leave feedback, ask about a workflow, or start a thread. Live comments are stored in Supabase; the local fallback keeps the conversation usable offline."
        action={
          <div className="flex items-center gap-3">
            <label className="label" htmlFor="discussion-sort">Sort</label>
            <select id="discussion-sort" value={sort} onChange={(event) => setSort(event.target.value as Sort)} className="field w-auto py-2 font-mono text-xs">
              <option value="best">Best</option>
              <option value="new">New</option>
              <option value="old">Old</option>
            </select>
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <div className="panel h-fit p-5">
          <div className="flex items-center gap-2">
            <MessageSquare size={15} className="text-accent" />
            <span className="label">Join the thread</span>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-widest text-muted">
            <span>{items.length} comments</span>
            {average && <span>★ {average} / 5 from {reviews.length} reviews</span>}
          </div>

          {supabase && (
            <button type="button" onClick={handleAuth} className="mt-4 font-mono text-[10px] uppercase tracking-widest text-accent hover:underline">
              {artist ? 'Artist mode on — log out' : 'Artist login'} →
            </button>
          )}
          {authStatus && <p className="mt-2 text-[11px] text-muted">{authStatus}</p>}

          <form onSubmit={postTop} className="mt-5 space-y-3">
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name (optional)" maxLength={40} className="field py-2.5 text-xs" />
            <select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="field py-2.5 font-mono text-xs" aria-label="Rating (optional)">
              <option value={0}>No rating</option>
              <option value={5}>5 stars</option>
              <option value={4}>4 stars</option>
              <option value={3}>3 stars</option>
              <option value={2}>2 stars</option>
              <option value={1}>1 star</option>
            </select>
            <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Write a review or start a thread" maxLength={500} className="field min-h-28 py-2.5 text-xs" />
            <input type="checkbox" className="absolute -left-[9999px]" tabIndex={-1} autoComplete="off" checked={bot} onChange={(event) => setBot(event.target.checked)} aria-hidden="true" />
            {(!live || artist) && (
              <label className="flex items-center gap-2 text-[11px] text-muted">
                <input type="checkbox" checked={asArtist} onChange={(event) => setAsArtist(event.target.checked)} className="accent-[#d8ff3e]" />
                {live ? 'Post as the artist' : 'Post as the artist (demo only)'}
              </label>
            )}
            <button type="submit" disabled={busy} className="inline-flex items-center gap-2 bg-accent px-4 py-2 text-xs font-semibold text-ink disabled:opacity-50">
              {busy ? 'Posting...' : 'Post comment'} <ArrowRight size={13} />
            </button>
            <p className="text-[11px] text-muted" role="status">{status}</p>
          </form>
        </div>

        <div className="panel p-5 sm:p-7">
          {offline && (
            <div className="mb-5 flex items-center gap-2 border border-accent/30 bg-accent/5 p-3 text-xs text-accent-soft">
              <WifiOff size={14} /> The discussion is temporarily offline. Showing the last available state.
            </div>
          )}
          {!offline && roots.length === 0 && <p className="text-sm text-muted">No comments yet. Be the first.</p>}
          <div className="space-y-7">
            {roots.map((comment) => (
              <ThreadItem
                key={comment.id}
                comment={comment}
                all={items}
                sort={sort}
                votes={votes}
                collapsed={collapsed}
                artist={artist && live}
                onVote={(id, value) => void handleVote(id, value)}
                onToggle={(id) =>
                  setCollapsed((current) => {
                    const next = new Set(current)
                    if (next.has(id)) next.delete(id)
                    else next.add(id)
                    return next
                  })
                }
                onDelete={(id) => void handleDelete(id)}
                onSubmit={submit}
              />
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}
