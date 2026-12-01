'use client'

import { useState, useEffect, useRef } from 'react'
import { type Pattern, type Problem } from '@/lib/patterns'
import { ChevronDown, Search, ArrowUpDown } from 'lucide-react'

interface ExtendedPattern extends Pattern {
  totalProblems: number
  completedProblems: number
  progress: number
}

interface Props {
  patterns: ExtendedPattern[]
  totalProblems: number
  totalCompleted: number
  overallProgress: number
}

const BG = '#0d1117'
const CARD = '#161b22'
const BORDER = '#21262d'
const TEXT = '#e6edf3'
const SUBTEXT = '#9ca3af'
const MUTED = '#6b7280'
const BLUE = '#58a6ff'
const GREEN = '#3fb950'
const MONO = '"SF Mono", "Fira Code", "Monaco", monospace'

const RING_TRACK = '#21262d'
const RING_MUTED = '#484f58'

function getAllProblems(pattern: ExtendedPattern): Problem[] {
  return pattern.problems
    ? pattern.problems
    : Object.values(pattern.subgroups!).flat()
}

function isProblemCompleted(problem: Problem, completedUrls: Set<string>, completedTitles: Set<string>): boolean {
  return completedUrls.has(problem.leetcode_url) || completedTitles.has(problem.title.toLowerCase().replace(/[^a-z0-9]/g, ''))
}

function ProgressRing({ progress, size = 40, strokeWidth = 4 }: { progress: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (progress / 100) * circumference
  const center = size / 2

  const isComplete = progress === 100
  const isEmpty = progress === 0

  let strokeColor: string
  if (isComplete) strokeColor = GREEN
  else if (isEmpty) strokeColor = RING_MUTED
  else strokeColor = BLUE

  const ringTransform = `rotate(-90deg ${center} ${center})`

  return (
    <svg
      width={size}
      height={size}
      aria-label={`${progress}% complete`}
      role="img"
    >
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke={RING_TRACK}
        strokeWidth={strokeWidth}
        transform={ringTransform}
      />
      {!isEmpty && (
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={ringTransform}
          style={{
            transition: 'stroke-dashoffset 0.4s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.2s',
          }}
        />
      )}
      <text
        x={center}
        y={center + 4}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily={MONO}
        fontSize={size * 0.28}
        fontWeight={600}
        fill={isComplete ? GREEN : isEmpty ? MUTED : TEXT}
        style={{ userSelect: 'none' }}
      >
        {progress}%
      </text>
      {isComplete && (
        <g transform={`translate(${size / 2}, ${size / 2})`}>
          <circle r={radius * 0.6} fill={GREEN} />
          <polyline
            points="-4 0 0 4 5 -5"
            fill="none"
            stroke="#0d1117"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  )
}

function Checkbox({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      style={{
        width: 18,
        height: 18,
        borderRadius: 4,
        border: `2px solid ${checked ? BLUE : BORDER}`,
        background: checked ? BLUE : 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'border-color 0.15s, background 0.15s',
        flexShrink: 0,
      }}
      aria-pressed={checked}
      aria-label={checked ? 'Mark as incomplete' : 'Mark as complete'}
    >
      {checked && (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </button>
  )
}

function PatternCard({
  pattern,
  isOpen,
  onToggle,
  completedUrls,
  completedTitles,
  onProblemToggle,
}: {
  pattern: ExtendedPattern
  isOpen: boolean
  onToggle: () => void
  completedUrls: Set<string>
  completedTitles: Set<string>
  onProblemToggle: (problem: Problem) => void
}) {
  const [contentHeight, setContentHeight] = useState(0)
  const contentRef = useRef<HTMLDivElement>(null)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

  useEffect(() => {
    if (isOpen && contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight)
    } else {
      setContentHeight(0)
    }
  }, [isOpen])

  const subgroups: [string, Problem[]][] = pattern.subgroups
    ? Object.entries(pattern.subgroups) as [string, Problem[]][]
    : [['Problems', pattern.problems ?? []]]

  const allPatternProblems = getAllProblems(pattern)
  const completedCount = allPatternProblems.filter(p =>
    isProblemCompleted(p, completedUrls, completedTitles)
  ).length
  const ringProgress = allPatternProblems.length > 0
    ? Math.round((completedCount / allPatternProblems.length) * 100)
    : 0

  const transitionDuration = prefersReducedMotion ? '0ms' : '200ms'

  return (
    <div
      style={{
        background: CARD,
        border: `1px solid ${BORDER}`,
        borderRadius: 12,
        overflow: 'hidden',
        transition: `border-color ${transitionDuration} ease`,
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = '#30363d' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER }}
    >
      <button
        onClick={onToggle}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '16px 18px',
          background: 'transparent',
          border: 'none',
          color: TEXT,
          textAlign: 'left',
          cursor: 'pointer',
        }}
        aria-expanded={isOpen}
        aria-controls={`${pattern.name}-content`}
      >
        <div style={{ flexShrink: 0 }}>
          <ProgressRing progress={ringProgress} size={40} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 4px', letterSpacing: '-0.01em' }}>{pattern.name}</h3>
          <p style={{ color: SUBTEXT, fontSize: 13, lineHeight: 1.5, margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{pattern.description}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <div style={{ textAlign: 'right', minWidth: 70 }}>
            <div style={{ color: TEXT, fontSize: 13, fontWeight: 600, fontFamily: MONO }}>
              {completedCount} / {allPatternProblems.length}
            </div>
            <div style={{ color: MUTED, fontSize: 11, fontFamily: MONO }}>completed</div>
          </div>
          <ChevronDown
            size={18}
            color={MUTED}
            style={{
              transition: `transform ${transitionDuration} cubic-bezier(0.4, 0, 0.2, 1)`,
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              flexShrink: 0,
            }}
          />
        </div>
      </button>

      <div
        id={`${pattern.name}-content`}
        style={{
          overflow: 'hidden',
          transition: `height ${transitionDuration} cubic-bezier(0.4, 0, 0.2, 1)`,
          height: isOpen ? contentHeight : 0,
        }}
      >
        <div ref={contentRef} style={{ padding: '0 18px 8px', borderTop: `1px solid ${BORDER}` }}>
          {pattern.description && (
            <p style={{
              color: SUBTEXT,
              fontSize: 13,
              lineHeight: 1.5,
              margin: '0 0 16px',
            }}>
              {pattern.description}
            </p>
          )}
          {subgroups.map(([groupName, problems]) => (
            <div key={groupName} style={{ marginBottom: 16 }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 10px',
                margin: '0 -8px 10px',
                background: 'rgba(22,27,34,0.5)',
                borderRadius: 6,
              }}>
                <span style={{ fontSize: 10, fontWeight: 600, fontFamily: MONO, letterSpacing: '0.06em', textTransform: 'uppercase', color: MUTED }}>{groupName}</span>
                <span style={{ marginLeft: 'auto', color: MUTED, fontSize: 11, fontFamily: MONO }}>{problems.length} problems</span>
              </div>

              <div className="problem-grid">
                {problems.map((problem) => {
                  const completed = isProblemCompleted(problem, completedUrls, completedTitles)

                  return (
                    <button
                      key={`${groupName}-${problem.title}-${problem.leetcode_url}`}
                      onClick={() => onProblemToggle(problem)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 12px',
                        background: completed ? 'rgba(63,185,80,0.05)' : 'transparent',
                        border: `1px solid ${completed ? 'rgba(63,185,80,0.15)' : 'transparent'}`,
                        borderRadius: 8,
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'background 0.1s, border-color 0.1s',
                        width: '100%',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background = completed ? 'rgba(63,185,80,0.08)' : 'rgba(255,255,255,0.02)'
                        e.currentTarget.style.borderColor = completed ? 'rgba(63,185,80,0.2)' : BORDER
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = completed ? 'rgba(63,185,80,0.05)' : 'transparent'
                        e.currentTarget.style.borderColor = completed ? 'rgba(63,185,80,0.15)' : 'transparent'
                      }}
                    >
                      <Checkbox checked={completed} onChange={() => onProblemToggle(problem)} />

                      <span style={{
                        flex: 1,
                        minWidth: 0,
                        color: completed ? MUTED : TEXT,
                        fontSize: 13,
                        fontWeight: completed ? 500 : 400,
                        textDecoration: 'none',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        transition: 'color 0.1s',
                      }}>
                        {problem.title}
                      </span>

                      <a
                        href={problem.leetcode_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        aria-label={`Open ${problem.title} on LeetCode`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 26,
                          height: 26,
                          borderRadius: 6,
                          color: MUTED,
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          transition: 'background 0.1s, color 0.1s',
                          flexShrink: 0,
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = 'rgba(88,166,255,0.1)'
                          e.currentTarget.style.color = BLUE
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = 'transparent'
                          e.currentTarget.style.color = MUTED
                        }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </a>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function DiscoverClient({ patterns }: Props) {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set())
  const [completedUrls, setCompletedUrls] = useState<Set<string>>(new Set())
  const [completedTitles, setCompletedTitles] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'completed' | 'incomplete'>('all')
  const [sortBy, setSortBy] = useState<'progress' | 'name'>('progress')

  const toggleSection = (name: string) => {
    setOpenSections(prev => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  const handleProblemToggle = (problem: Problem) => {
    const normTitle = problem.title.toLowerCase().replace(/[^a-z0-9]/g, '')
    const isCompleted = completedUrls.has(problem.leetcode_url) || completedTitles.has(normTitle)

    setCompletedUrls(prev => {
      const next = new Set(prev)
      if (isCompleted) next.delete(problem.leetcode_url)
      else next.add(problem.leetcode_url)
      return next
    })
    setCompletedTitles(prev => {
      const next = new Set(prev)
      if (isCompleted) next.delete(normTitle)
      else next.add(normTitle)
      return next
    })
  }

  const filteredPatterns = patterns
    .filter(pattern => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchesName = pattern.name.toLowerCase().includes(query)
        const matchesDesc = pattern.description.toLowerCase().includes(query)
        const matchesProblems = getAllProblems(pattern).some(p => p.title.toLowerCase().includes(query))
        if (!matchesName && !matchesDesc && !matchesProblems) return false
      }

      if (filter === 'completed' && pattern.progress !== 100) return false
      if (filter === 'incomplete' && pattern.progress === 100) return false

      return true
    })
    .sort((a, b) => {
      if (sortBy === 'progress') {
        return b.progress - a.progress
      }
      return a.name.localeCompare(b.name)
    })

  const controlHeight = 44

  const allProblemsList = patterns.flatMap(getAllProblems)
  const totalProblemsCount = allProblemsList.length
  const totalCompletedCount = allProblemsList.filter(p =>
    isProblemCompleted(p, completedUrls, completedTitles)
  ).length
  const overallProgressCount = totalProblemsCount > 0
    ? Math.round((totalCompletedCount / totalProblemsCount) * 100)
    : 0
  const completedPatternsCount = patterns.filter(p => {
    const ps = getAllProblems(p)
    return ps.length > 0 && ps.every(pp => isProblemCompleted(pp, completedUrls, completedTitles))
  }).length

  return (
    <div style={{ minHeight: '100vh', background: BG, color: TEXT, fontFamily: '"Inter", system-ui, sans-serif' }}>
      <style jsx global>{`
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: #0d1117; }
        ::-webkit-scrollbar-thumb { background: #21262d; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #30363d; }
        .problem-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 8px;
        }
        @media (min-width: 768px) {
          .problem-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>

      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px 60px' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ marginBottom: 20 }}>
            <h1 style={{ fontSize: 28, fontWeight: 700, margin: '0 0 4px', letterSpacing: '-0.02em' }}>
              Explore Patterns
            </h1>
            <p style={{ color: SUBTEXT, fontSize: 14, margin: 0, maxWidth: 500 }}>
              Master DSA patterns with curated problem sets. Track your progress and mark problems as complete.
            </p>
          </div>

          {/* Stats Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap', marginBottom: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ color: TEXT, fontSize: 24, fontWeight: 700, fontFamily: MONO }}>
                {totalCompletedCount} / {totalProblemsCount}
              </div>
              <div style={{ color: MUTED, fontSize: 12, fontFamily: MONO }}>Problems Solved</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ color: TEXT, fontSize: 24, fontWeight: 700, fontFamily: MONO }}>
                {completedPatternsCount} / {patterns.length}
              </div>
              <div style={{ color: MUTED, fontSize: 12, fontFamily: MONO }}>Patterns Mastered</div>
            </div>
          </div>

          {/* Overall Progress Bar */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ color: SUBTEXT, fontSize: 12, fontFamily: MONO, fontWeight: 500 }}>Overall Progress</span>
              <span style={{ color: MUTED, fontSize: 11, fontFamily: MONO }}>{overallProgressCount}% complete</span>
            </div>
            <div style={{ height: 8, background: '#0d1117', border: `1px solid ${BORDER}`, borderRadius: 999, overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${overallProgressCount}%`,
                  background: overallProgressCount === 100 ? GREEN : BLUE,
                  borderRadius: 999,
                  transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
                role="progressbar"
                aria-valuenow={overallProgressCount}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Overall progress"
              />
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
              <Search
                width={18}
                height={18}
                color={MUTED}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              />
              <input
                type="text"
                placeholder="Search patterns, problems..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  height: controlHeight,
                  padding: `0 14px 0 42px`,
                  background: CARD,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 8,
                  color: TEXT,
                  fontSize: 13,
                  fontFamily: 'inherit',
                  outline: 'none',
                  transition: 'border-color 0.15s, box-shadow 0.15s',
                }}
                onFocus={e => { e.currentTarget.style.borderColor = BLUE; e.currentTarget.style.boxShadow = `0 0 0 3px rgba(88,166,255,0.1)` }}
                onBlur={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.boxShadow = 'none' }}
                aria-label="Search patterns and problems"
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 8, padding: 4, height: controlHeight }}>
              {(['all', 'incomplete', 'completed'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    height: '100%',
                    padding: '0 14px',
                    border: 'none',
                    background: filter === f ? BLUE : 'transparent',
                    color: filter === f ? BG : TEXT,
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 500,
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                    transition: 'background 0.15s, color 0.15s',
                    whiteSpace: 'nowrap',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>

            <div style={{ position: 'relative', height: controlHeight }}>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as 'progress' | 'name')}
                style={{
                  height: '100%',
                  padding: '0 36px 0 14px',
                  background: CARD,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 8,
                  color: TEXT,
                  fontSize: 12,
                  fontWeight: 500,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  appearance: 'none',
                  outline: 'none',
                  transition: 'border-color 0.15s',
                }}
                onFocus={e => { e.currentTarget.style.borderColor = BLUE; e.currentTarget.style.boxShadow = `0 0 0 3px rgba(88,166,255,0.1)` }}
                onBlur={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.boxShadow = 'none' }}
                aria-label="Sort patterns by"
              >
                <option value="progress">Progress</option>
                <option value="name">Name</option>
              </select>
              <ArrowUpDown
                width={16}
                height={16}
                color={MUTED}
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              />
            </div>
          </div>
        </div>

        {/* Patterns Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
            gap: 14,
          }}
          role="list"
          aria-label="DSA Patterns"
        >
          {filteredPatterns.length === 0 ? (
            <div
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '60px 20px',
                background: CARD,
                border: `1px dashed ${BORDER}`,
                borderRadius: 12,
              }}
            >
              <Search width={48} height={48} color={MUTED} style={{ marginBottom: 12, opacity: 0.5 }} />
              <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 600 }}>No patterns found</h3>
              <p style={{ color: SUBTEXT, margin: 0 }}>Try adjusting your search or filter to find what you&apos;re looking for.</p>
            </div>
          ) : (
            filteredPatterns.map((pattern) => (
              <div
                key={pattern.name}
                style={{ gridColumn: openSections.has(pattern.name) ? '1 / -1' : 'auto' }}
              >
                <PatternCard
                  pattern={pattern}
                  isOpen={openSections.has(pattern.name)}
                  onToggle={() => toggleSection(pattern.name)}
                  completedUrls={completedUrls}
                  completedTitles={completedTitles}
                  onProblemToggle={handleProblemToggle}
                />
              </div>
            ))
          )}
        </div>

        {filteredPatterns.length > 0 && (
          <div style={{ marginTop: 28, textAlign: 'center' }}>
            <p style={{ color: MUTED, fontSize: 12, fontFamily: MONO }}>
              {filteredPatterns.length} of {patterns.length} patterns shown
              {searchQuery && ` · filtered by "${searchQuery}"`}
              {filter !== 'all' && ` · ${filter}`}
              {sortBy !== 'progress' && ` · sorted by ${sortBy}`}
            </p>
          </div>
        )}
      </main>
    </div>
  )
}