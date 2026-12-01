import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DiscoverClient from './DiscoverClient'
import { patterns, type Pattern, type Problem } from '@/lib/patterns'

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]/g, '')
}

export default async function DiscoverPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: userProblems } = await supabase
    .from('problems')
    .select('title, leetcode_url, normalized_title')
    .eq('user_id', user.id)

  const completedSet = new Set(
    (userProblems ?? []).map(p => normalizeTitle(p.title))
  )

  const completedUrls = new Set(
    (userProblems ?? []).map(p => p.leetcode_url)
  )

  const patternsWithProgress = patterns.map((pattern: Pattern) => {
    const allProblems: Problem[] = pattern.problems
      ? pattern.problems
      : Object.values(pattern.subgroups!).flat()

    const completed = allProblems.filter(p =>
      completedSet.has(normalizeTitle(p.title)) || completedUrls.has(p.leetcode_url)
    ).length

    return {
      ...pattern,
      totalProblems: allProblems.length,
      completedProblems: completed,
      progress: allProblems.length > 0 ? Math.round((completed / allProblems.length) * 100) : 0
    }
  })

  const totalProblems = patternsWithProgress.reduce((sum, p) => sum + p.totalProblems, 0)
  const totalCompleted = patternsWithProgress.reduce((sum, p) => sum + p.completedProblems, 0)
  const overallProgress = totalProblems > 0 ? Math.round((totalCompleted / totalProblems) * 100) : 0

  return (
    <DiscoverClient
      patterns={patternsWithProgress}
      totalProblems={totalProblems}
      totalCompleted={totalCompleted}
      overallProgress={overallProgress}
    />
  )
}