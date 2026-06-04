/**
 * Icon mapping for Lucide React icons
 * Provides dynamic access to all ~1000 Lucide icons
 */

import * as LucideIcons from 'lucide-react'
import type { LucideProps } from 'lucide-react'
import React from 'react'

// Type for icon names (PascalCase, e.g. 'CheckCircle2', 'Phone', 'Mail')
export type IconName = keyof typeof LucideIcons

// Popular/commonly used icons for quick access
export const POPULAR_ICONS: IconName[] = [
  'CheckCircle2',
  'Phone',
  'Mail',
  'MapPin',
  'Globe',
  'Clock',
  'Calendar',
  'Users',
  'Award',
  'BookOpen',
  'GraduationCap',
  'Heart',
  'Sparkles',
  'Zap',
  'Target',
  'TrendingUp',
  'Shield',
  'Lightbulb',
  'MessageCircle',
  'Star',
  'Search',
  'Settings',
  'Download',
  'Upload',
  'Copy',
  'Trash2',
  'Edit',
  'Plus',
  'Minus',
  'X',
  'ChevronDown',
  'ChevronUp',
  'ChevronRight',
  'ChevronLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'Store',
  'ShoppingCart',
  'DollarSign',
  'Briefcase',
  'Code',
  'Database',
  'Server',
  'Lock',
  'AlertCircle',
  'Info',
  'HelpCircle',
]

/**
 * Get all available icon names from Lucide React
 * Returns sorted array of PascalCase icon names
 */
export function getAllIconNames(): IconName[] {
  return Object.keys(LucideIcons)
    .filter((key) => {
      // Filter out non-icon exports (forwardRef, etc.)
      const value = (LucideIcons as Record<string, unknown>)[key]
      return (
        React.isValidElement(value) ||
        (typeof value === 'function' &&
          // Check if it's a component (not a utility function)
          /^[A-Z]/.test(key))
      )
    })
    .sort() as IconName[]
}

/**
 * Get a Lucide icon component by name
 * @param name - PascalCase icon name (e.g. 'CheckCircle2')
 * @returns Icon component or null if not found
 */
export function getIcon(
  name: string | null | undefined
): React.ComponentType<LucideProps> | null {
  if (!name) return null

  const component = (LucideIcons as Record<string, unknown>)[name]

  if (
    component &&
    typeof component === 'function' &&
    /^[A-Z]/.test(name)
  ) {
    return component as React.ComponentType<LucideProps>
  }

  return null
}

/**
 * Search icons by name (case-insensitive)
 * @param query - Search query
 * @param limit - Maximum number of results
 * @returns Array of matching icon names
 */
export function searchIcons(query: string, limit: number = 50): IconName[] {
  const lowerQuery = query.toLowerCase()

  return getAllIconNames()
    .filter((name) => name.toLowerCase().includes(lowerQuery))
    .slice(0, limit) as IconName[]
}

/**
 * Get paginated icons
 * @param page - Page number (0-indexed)
 * @param pageSize - Number of icons per page
 * @returns Array of icon names for the page
 */
export function getIconsPage(
  page: number = 0,
  pageSize: number = 30
): IconName[] {
  const allIcons = getAllIconNames()
  const start = page * pageSize
  const end = start + pageSize

  return allIcons.slice(start, end) as IconName[]
}

/**
 * Get total number of available icons
 */
export function getTotalIconsCount(): number {
  return getAllIconNames().length
}

/**
 * Get total number of pages
 */
export function getTotalPages(pageSize: number = 30): number {
  return Math.ceil(getTotalIconsCount() / pageSize)
}
