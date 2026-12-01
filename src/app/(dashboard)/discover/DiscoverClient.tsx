'use client'

import { useState, useEffect, useRef } from 'react'
import { type Pattern, type Problem } from '@/lib/patterns'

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
const SUBTEXT = '#8b949e'
const MUTED = '#484f58'
const BLUE = '#58a6ff'
const PURPLE = '#a78bfa'
const GREEN = '#3fb950'
const GOLD = '#d29922'
const RED = '#f85149'
const GRADIENT = 'linear-gradient(135deg, #58a6ff, #a78bfa)'
const MONO = '"SF Mono", "Fira Code", "Monaco", monospace'

function getAllProblems(pattern: ExtendedPattern): Problem[] {
  return pattern.problems
    ? pattern.problems
    : Object.values(pattern.subgroups!).flat()
}

function isProblemCompleted(problem: Problem, completedUrls: Set<string>, completedTitles: Set<string>): boolean {
  return completedUrls.has(problem.leetcode_url) || completedTitles.has(problem.title.toLowerCase().replace(/[^a-z0-9]/g, ''))
}

function getDifficultyColor(title: string): string {
  const lower = title.toLowerCase()
  if (lower.includes('hard') || lower.includes('difficult')) return RED
  if (lower.includes('medium')) return GOLD
  return BLUE
}

function Checkbox({ checked, onChange, disabled = false }: { checked: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onChange}
      disabled={disabled}
      style={{
        width: 20,
        height: 20,
        borderRadius: 5,
        border: `2px solid ${checked ? GREEN : BORDER}`,
        background: checked ? GREEN : 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.15s ease',
        flexShrink: 0,
        opacity: disabled ? 0.5 : 1,
      }}
      aria-pressed={checked}
      aria-label={checked ? 'Mark as incomplete' : 'Mark as complete'}
    >
      {checked && (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0d1117" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </button>
  )
}

function ProgressRing({ progress, size = 48, strokeWidth = 4 }: { progress: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (progress / 100) * circumference

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={BORDER}
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={progress === 100 ? GREEN : BLUE}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{
          transition: 'stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.3s',
          filter: progress === 100 ? 'drop-shadow(0 0 6px rgba(63,185,80,0.5))' : 'none',
        }}
      />
    </svg>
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

  return (
    <div
      style={{
        background: CARD,
        border: `1px solid ${BORDER}`,
        borderRadius: 14,
        overflow: 'hidden',
        transition: 'border-color 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(88,166,255,0.3)'; e.currentTarget.style.boxShadow = '0 4px 24px rgba(88,166,255,0.08)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.boxShadow = 'none' }}
    >
      <button
        onClick={onToggle}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '18px 20px',
          background: 'transparent',
          border: 'none',
          color: TEXT,
          textAlign: 'left',
          cursor: 'pointer',
        }}
        aria-expanded={isOpen}
      >
        <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(88,166,255,0.12)', border: '1px solid rgba(88,166,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'transform 0.2s' }}>
          <ProgressRing progress={pattern.progress} size={32} strokeWidth={3} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, letterSpacing: '-0.02em' }}>{pattern.name}</h3>
            <span style={{
              fontSize: 11,
              fontWeight: 600,
              fontFamily: MONO,
              padding: '2px 8px',
              borderRadius: 999,
              background: pattern.progress === 100 ? 'rgba(63,185,80,0.15)' : 'rgba(88,166,255,0.12)',
              color: pattern.progress === 100 ? GREEN : BLUE,
              border: `1px solid ${pattern.progress === 100 ? 'rgba(63,185,80,0.3)' : 'rgba(88,166,255,0.25)'}`,
            }}>
              {pattern.progress}%
            </span>
          </div>
          <p style={{ color: SUBTEXT, fontSize: 13, lineHeight: 1.5, margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{pattern.description}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <div style={{ textAlign: 'right', minWidth: 70 }}>
            <div style={{ color: TEXT, fontSize: 14, fontWeight: 700, fontFamily: MONO }}>
              {pattern.completedProblems} / {pattern.totalProblems}
            </div>
            <div style={{ color: MUTED, fontSize: 11, fontFamily: MONO }}>completed</div>
          </div>
          <svg
            width={20}
            height={20}
            viewBox="0 0 24 24"
            fill="none"
            stroke={MUTED}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>

      <div style={{ overflow: 'hidden', transition: 'height 0.3s cubic-bezier(0.4, 0, 0.2, 1)', height: isOpen ? contentHeight : 0 }}>
        <div ref={contentRef} style={{ padding: '0 20px 20px' }}>
          <div style={{
            height: 4,
            background: 'linear-gradient(90deg, transparent, rgba(88,166,255,0.15), transparent)',
            borderRadius: 2,
            marginBottom: 16,
          }}>
            <div
              style={{
                height: '100%',
                width: `${pattern.progress}%`,
                background: pattern.progress === 100
                  ? 'linear-gradient(90deg, #3fb950, #58a6ff)'
                  : GRADIENT,
                borderRadius: 2,
                transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            />
          </div>

          {subgroups.map(([groupName, problems]) => (
            <div key={groupName} style={{ marginBottom: 20 }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 12px',
                margin: '0 -12px 12px',
                background: 'rgba(22,27,34,0.5)',
                borderRadius: 8,
                borderLeft: '3px solid',
                borderLeftColor: groupName.includes('Fixed') || groupName.includes('Level') || groupName.includes('Take') || groupName.includes('Topological') ? BLUE :
                  groupName.includes('Variable') || groupName.includes('Construction') || groupName.includes('Infinite') || groupName.includes('Union') ? PURPLE :
                    groupName.includes('Height') || groupName.includes('Longest') || groupName.includes('Graph') ? GREEN : GOLD,
              }}>
                <span style={{ fontSize: 10, fontWeight: 700, fontFamily: MONO, letterSpacing: '0.08em', textTransform: 'uppercase', color: SUBTEXT }}>{groupName}</span>
                <span style={{ marginLeft: 'auto', color: MUTED, fontSize: 11, fontFamily: MONO }}>{problems.length} problems</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {problems.map((problem) => {
                  const completed = isProblemCompleted(problem, completedUrls, completedTitles)
                  const diffColor = getDifficultyColor(problem.title)

                  return (
                    <button
                      key={`${groupName}-${problem.title}-${problem.leetcode_url}`}
                      onClick={() => onProblemToggle(problem)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '12px 14px',
                        background: completed ? 'rgba(63,185,80,0.06)' : 'rgba(22,27,34,0.4)',
                        border: `1px solid ${completed ? 'rgba(63,185,80,0.2)' : BORDER}`,
                        borderRadius: 10,
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'all 0.15s ease',
                        width: '100%',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background = completed ? 'rgba(63,185,80,0.1)' : 'rgba(88,166,255,0.05)'
                        e.currentTarget.style.borderColor = completed ? 'rgba(63,185,80,0.3)' : 'rgba(88,166,255,0.3)'
                        e.currentTarget.style.transform = 'translateX(2px)'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = completed ? 'rgba(63,185,80,0.06)' : 'rgba(22,27,34,0.4)'
                        e.currentTarget.style.borderColor = completed ? 'rgba(63,185,80,0.2)' : BORDER
                        e.currentTarget.style.transform = 'translateX(0)'
                      }}
                    >
                      <Checkbox checked={completed} onChange={() => onProblemToggle(problem)} />

                      <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 8,
                          height: 8,
                          borderRadius: 2,
                          background: diffColor,
                          boxShadow: `0 0 8px ${diffColor}60`,
                          flexShrink: 0,
                        }} />
                        <span style={{
                          color: completed ? GREEN : TEXT,
                          fontSize: 13.5,
                          fontWeight: completed ? 600 : 500,
                          textDecoration: completed ? 'line-through' : 'none',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          transition: 'color 0.15s',
                        }}>
                          {problem.title}
                        </span>
                      </div>

                      <a
                        href={problem.leetcode_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '6px 12px',
                          background: 'rgba(88,166,255,0.1)',
                          border: '1px solid rgba(88,166,255,0.2)',
                          borderRadius: 8,
                          color: BLUE,
                          fontSize: 11.5,
                          fontWeight: 600,
                          fontFamily: MONO,
                          textDecoration: 'none',
                          transition: 'all 0.15s',
                          flexShrink: 0,
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = 'rgba(88,166,255,0.2)'
                          e.currentTarget.style.borderColor = BLUE
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = 'rgba(88,166,255,0.1)'
                          e.currentTarget.style.borderColor = 'rgba(88,166,255,0.2)'
                        }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                        <span>Open</span>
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

export default function DiscoverClient({ patterns, totalProblems, totalCompleted, overallProgress }: Props) {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set())
  const [completedUrls, setCompletedUrls] = useState<Set<string>>(new Set())
  const [completedTitles, setCompletedTitles] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'completed' | 'incomplete'>('all')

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

  const filteredPatterns = patterns.filter(pattern => {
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

  const completedPatterns = patterns.filter(p => p.progress === 100).length

  return (
    <div style={{ minHeight: '100vh', background: BG, color: TEXT, fontFamily: '"Inter", system-ui, sans-serif' }}>
      <style jsx global>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseRing {
          0% { box-shadow: 0 0 0 0 rgba(88,166,255,0.4); }
          70% { box-shadow: 0 0 0 12px rgba(88,166,255,0); }
          100% { box-shadow: 0 0 0 0 rgba(88,166,255,0); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: #0d1117; }
        ::-webkit-scrollbar-thumb { background: #21262d; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #30363d; }
      `}</style>

      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px 60px' }}>
        {/* Header with Analytics */}
        <div style={{ marginBottom: '32px', animation: 'fadeInUp 0.5s ease-out' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 10, fontWeight: 700, fontFamily: MONO, letterSpacing: '0.12em', textTransform: 'uppercase', color: BLUE, background: 'rgba(88,166,255,0.1)', padding: '4px 10px', borderRadius: 999, border: '1px solid rgba(88,166,255,0.2)' }}>
                  DISCOVER
                </span>
                <span style={{ color: MUTED, fontSize: 11, fontFamily: MONO }}>{patterns.length} Patterns</span>
              </div>
              <h1 style={{ fontSize: 32, fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.03em', background: 'linear-gradient(135deg, #e6edf3, #8b949e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Explore Patterns
              </h1>
              <p style={{ color: SUBTEXT, fontSize: 15, margin: 0, maxWidth: 500 }}>
                Master DSA patterns with curated problem sets. Track your progress and mark problems as complete.
              </p>
            </div>

            {/* Overall Progress Ring */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexShrink: 0 }}>
              <div style={{ position: 'relative' }}>
                <ProgressRing progress={overallProgress} size={72} strokeWidth={5} />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                  <span style={{ fontSize: 20, fontWeight: 800, fontFamily: MONO, color: overallProgress === 100 ? GREEN : TEXT }}>{overallProgress}%</span>
                  <span style={{ fontSize: 10, fontFamily: MONO, color: MUTED }}>Complete</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'right' }}>
                <div>
                  <div style={{ color: TEXT, fontSize: 22, fontWeight: 800, fontFamily: MONO }}>{totalCompleted} / {totalProblems}</div>
                  <div style={{ color: MUTED, fontSize: 11, fontFamily: MONO }}>Problems Solved</div>
                </div>
                <div>
                  <div style={{ color: PURPLE, fontSize: 22, fontWeight: 800, fontFamily: MONO }}>{completedPatterns} / {patterns.length}</div>
                  <div style={{ color: MUTED, fontSize: 11, fontFamily: MONO }}>Patterns Mastered</div>
                </div>
              </div>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 280, maxWidth: 420 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={MUTED} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Search patterns, problems..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px 12px 44px',
                  background: CARD,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 10,
                  color: TEXT,
                  fontSize: 13.5,
                  fontFamily: 'inherit',
                  outline: 'none',
                  transition: 'border-color 0.15s, box-shadow 0.15s',
                }}
                onFocus={e => { e.currentTarget.style.borderColor = BLUE; e.currentTarget.style.boxShadow = `0 0 0 3px rgba(88,166,255,0.15)` }}
                onBlur={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.boxShadow = 'none' }}
              />
            </div>

            <div style={{ display: 'flex', gap: 6, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 4 }}>
              {(['all', 'incomplete', 'completed'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    padding: '8px 16px',
                    border: 'none',
                    background: filter === f ? GRADIENT : 'transparent',
                    color: filter === f ? BG : TEXT,
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div style={{ marginBottom: 28, animation: 'fadeInUp 0.5s ease-out 0.1s both' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: GRADIENT }} />
              <span style={{ color: SUBTEXT, fontSize: 12, fontFamily: MONO, fontWeight: 600 }}>Overall Progress</span>
            </div>
            <span style={{ color: MUTED, fontSize: 11, fontFamily: MONO }}>{overallProgress}% complete</span>
          </div>
          <div style={{ height: 10, background: '#0d1117', border: `1px solid ${BORDER}`, borderRadius: 999, overflow: 'hidden', position: 'relative' }}>
            <div
              style={{
                height: '100%',
                width: `${overallProgress}%`,
                background: overallProgress === 100
                  ? 'linear-gradient(90deg, #3fb950, #58a6ff)'
                  : GRADIENT,
                borderRadius: 999,
                transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
                position: 'relative',
              }}
            >
              {overallProgress > 5 && overallProgress < 100 && (
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)',
                  backgroundSize: '200% 100%',
                  animation: 'shimmer 1.5s infinite',
                }} />
              )}
            </div>
          </div>
        </div>

        {/* Patterns Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
            gap: 16,
          }}
          role="list"
          aria-label="DSA Patterns"
        >
          {filteredPatterns.length === 0 ? (
            <div
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '80px 20px',
                background: CARD,
                border: `1px dashed ${BORDER}`,
                borderRadius: 16,
              }}
            >
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700 }}>No patterns found</h3>
              <p style={{ color: SUBTEXT, margin: 0 }}>Try adjusting your search or filter to find what you&apos;re looking for.</p>
            </div>
          ) : (
            filteredPatterns.map((pattern, index) => (
              <div key={pattern.name} style={{ animation: `fadeInUp 0.4s ease-out ${Math.min(index * 0.05, 0.3)}s both` }}>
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
          <div style={{ marginTop: 32, textAlign: 'center', animation: 'fadeInUp 0.5s ease-out 0.3s both' }}>
            <p style={{ color: MUTED, fontSize: 13, fontFamily: MONO }}>
              {filteredPatterns.length} of {patterns.length} patterns shown
              {searchQuery && ` · filtered by "${searchQuery}"`}
              {filter !== 'all' && ` · ${filter}`}
            </p>
          </div>
        )}

        {/* Footer Stats */}
        <div style={{ marginTop: 40, paddingTop: 24, borderTop: `1px solid ${BORDER}`, animation: 'fadeInUp 0.5s ease-out 0.4s both' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
            <StatCard label="Total Problems" value={totalProblems} color={BLUE} icon="📚" />
            <StatCard label="Completed" value={totalCompleted} color={GREEN} icon="✅" />
            <StatCard label="Remaining" value={totalProblems - totalCompleted} color={GOLD} icon="⏳" />
            <StatCard label="Patterns" value={patterns.length} color={PURPLE} icon="🎯" />
            <StatCard label="Mastered" value={completedPatterns} color={GREEN} icon="🏆" />
            <StatCard label="Progress" value={`${overallProgress}%`} color={overallProgress === 100 ? GREEN : BLUE} icon="📈" />
          </div>
        </div>
      </main>
    </div>
  )
}

function StatCard({ label, value, color, icon }: { label: string; value: string | number; color: string; icon: string }) {
  return (
    <div style={{
      background: `linear-gradient(135deg, ${CARD}, ${BG})`,
      border: `1px solid ${BORDER}`,
      borderRadius: 12,
      padding: '20px 16px',
      textAlign: 'center',
      transition: 'border-color 0.2s, transform 0.2s',
    }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = `${color}50`; e.currentTarget.style.transform = 'translateY(-2px)' }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.transform = 'translateY(0)' }}
    >
      <div style={{ fontSize: 24, marginBottom: 8, display: 'inline-block' }}>{icon}</div>
      <div style={{ color: TEXT, fontSize: 28, fontWeight: 800, fontFamily: MONO, lineHeight: 1, marginBottom: 4 }}>{value}</div>
      <div style={{ color: SUBTEXT, fontSize: 11, fontFamily: MONO, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{label}</div>
    </div>
  )
}