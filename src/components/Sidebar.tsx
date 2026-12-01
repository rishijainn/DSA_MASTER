'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home,
  History,
  BarChart2,
  Compass,
  TrendingUp,
  Settings,
  Lock,
} from 'lucide-react'

interface NavItem {
  icon: React.ElementType
  label: string
  path: string
  locked?: boolean
  tooltip?: string
}

const NAV_ITEMS: NavItem[] = [
  { icon: Home, label: 'Dashboard', path: '/dashboard' },
  { icon: History, label: 'History', path: '/history' },
  { icon: BarChart2, label: 'Analyse', path: '/analyse', locked: true, tooltip: 'Advanced analytics coming soon' },
  { icon: Compass, label: 'Discover', path: '/discover' },
  { icon: TrendingUp, label: 'Progress', path: '/progress' },
  { icon: Settings, label: 'Settings', path: '/settings' },
]

function Tooltip({ children, text }: { children: React.ReactElement; text: string }) {
  const [visible, setVisible] = useState(false)

  return (
    <div
      style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          style={{
            position: 'absolute',
            left: 'calc(100% + 10px)',
            top: '50%',
            transform: 'translateY(-50%)',
            background: '#161b22',
            border: '1px solid #21262d',
            borderRadius: 6,
            padding: '6px 10px',
            fontSize: 12,
            color: '#9ca3af',
            whiteSpace: 'nowrap',
            zIndex: 50,
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
          }}
          role="tooltip"
        >
          {text}
        </div>
      )}
    </div>
  )
}

export default function Sidebar() {
  const pathname = usePathname()
  const [showModal, setShowModal] = useState(false)

  return (
    <aside
      style={{
        width: '260px',
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        background: '#0d1117',
        borderRight: '1px solid #21262d',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 20,
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '24px 20px', borderBottom: '1px solid #21262d', position: 'relative' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img
            src="/logo.svg"
            alt="DSA Master"
            style={{ height: '80px', flexShrink: 0 }}
          />
        </div>
      </div>

      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {NAV_ITEMS.map((item) => {
          const active = !item.locked && (pathname === item.path || pathname.startsWith(`${item.path}/`))
          const Icon = item.icon

          if (item.locked) {
            return (
              <Tooltip key={item.path} text={item.tooltip || 'Coming soon'}>
                <button
                  onClick={() => setShowModal(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    textDecoration: 'none',
                    background: 'transparent',
                    border: '1px solid transparent',
                    color: '#6b7280',
                    fontWeight: '400',
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(88,166,255,0.08)';
                    e.currentTarget.style.color = '#8b949e';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#6b7280';
                  }}
                  aria-label={`${item.label} (locked)`}
                >
                  <span style={{ width: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon width={18} height={18} strokeWidth={2} />
                  </span>
                  <span style={{ fontSize: '13px', flex: 1 }}>{item.label}</span>
                  <Lock width={14} height={14} strokeWidth={2} color="#6b7280" />
                </button>
              </Tooltip>
            )
          }

          return (
            <Link
              key={item.path}
              href={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 14px',
                borderRadius: '10px',
                textDecoration: 'none',
                background: active ? 'rgba(88,166,255,0.12)' : 'transparent',
                border: active ? '1px solid rgba(88,166,255,0.25)' : '1px solid transparent',
                color: active ? '#58a6ff' : '#9ca3af',
                fontWeight: active ? '600' : '400',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = active ? 'rgba(88,166,255,0.15)' : 'rgba(88,166,255,0.08)';
                e.currentTarget.style.color = active ? '#58a6ff' : '#b1b8c1';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = active ? 'rgba(88,166,255,0.12)' : 'transparent';
                e.currentTarget.style.color = active ? '#58a6ff' : '#9ca3af';
              }}
            >
              <span style={{ width: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon width={18} height={18} strokeWidth={2} />
              </span>
              <span style={{ fontSize: '13px' }}>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Coming Soon Modal */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#161b22',
              border: '1px solid #21262d',
              borderRadius: 16,
              padding: '36px 32px',
              maxWidth: 340,
              width: '90%',
              textAlign: 'center',
              boxShadow: '0 16px 48px rgba(0,0,0,0.4)',
            }}
          >
            <div style={{
              width: 56, height: 56, borderRadius: 14, margin: '0 auto 18px',
              background: 'rgba(88,166,255,0.1)', border: '1px solid rgba(88,166,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Lock width={24} height={24} strokeWidth={2} color="#58a6ff" />
            </div>
            <h3 style={{ color: '#e6edf3', fontSize: 18, fontWeight: 700, margin: '0 0 8px' }}>Coming Soon</h3>
            <p style={{ color: '#9ca3af', fontSize: 13, margin: '0 0 20px', lineHeight: 1.6 }}>
              Advanced analytics and insights are on the way. Stay tuned.
            </p>
            <button
              onClick={() => setShowModal(false)}
              style={{
                background: 'rgba(88,166,255,0.12)',
                border: '1px solid rgba(88,166,255,0.25)',
                borderRadius: 10,
                padding: '10px 28px',
                color: '#58a6ff',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Got it
            </button>
          </div>
        </div>
      )}

    </aside>
  )
}