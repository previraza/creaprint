import { pgTable, uuid, text, jsonb, timestamp, integer, boolean } from 'drizzle-orm/pg-core'
import { sql, relations } from 'drizzle-orm'
import type { BrochureTemplate } from '@/lib/templates'

// Export Better Auth tables
export { user, session, account, verification, organization, member, invitation } from './schema-better-auth'
import { user } from './schema-better-auth'

// User Profile table (extends better-auth user with additional profile fields)
export const userProfile = pgTable('user_profile', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  userId: text('user_id').notNull().unique().references(() => user.id, { onDelete: 'cascade' }),
  username: text('username').unique(), // Public username for profile URL
  bio: text('bio'), // Short bio
  website: text('website'), // Personal website URL
  avatar: text('avatar'), // Avatar image URL (Vercel Blob)
  metadata: jsonb('metadata').$type<{ socialLinks?: { twitter?: string; github?: string; linkedin?: string } }>(), // Social links
  createdAt: timestamp('created_at').default(sql`now()`).notNull(),
  updatedAt: timestamp('updated_at').default(sql`now()`).notNull(),
})

// Relations
export const userProfileRelations = relations(userProfile, ({ one }) => ({
  user: one(user, { fields: [userProfile.userId], references: [user.id] }),
}))

// User Preferences table (theme, language, accessibility)
export const userPreferences = pgTable('user_preferences', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  userId: text('user_id').notNull().unique().references(() => user.id, { onDelete: 'cascade' }),
  theme: text('theme').default('system'), // 'light' | 'dark' | 'system'
  language: text('language').default('fr'), // 'fr' | 'en'
  reduceMotion: boolean('reduce_motion').default(false),
  highContrast: boolean('high_contrast').default(false),
  createdAt: timestamp('created_at').default(sql`now()`).notNull(),
  updatedAt: timestamp('updated_at').default(sql`now()`).notNull(),
})

// Relations
export const userPreferencesRelations = relations(userPreferences, ({ one }) => ({
  user: one(user, { fields: [userPreferences.userId], references: [user.id] }),
}))

// Projects table (updated with user/org ownership)
export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  name: text('name').notNull(),
  templateData: jsonb('template_data').$type<BrochureTemplate>().notNull(),
  thumbnailUrl: text('thumbnail_url'),
  format: text('format'), // 'trifold-a4', 'bifold-a4', etc.
  category: text('category'), // 'business', 'school', etc.
  visibility: text('visibility').default('private'), // 'private', 'organization', 'community'
  userId: text('user_id').notNull(), // Owner user ID (required)
  orgId: text('org_id'), // Owner organization ID (optional, if org project)
  createdAt: timestamp('created_at').default(sql`now()`).notNull(),
  updatedAt: timestamp('updated_at').default(sql`now()`).notNull(),
})

// Plans table
export const plans = pgTable('plans', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  name: text('name').notNull(), // 'free', 'pro', 'team', 'enterprise'
  description: text('description'),
  monthlyPrice: integer('monthly_price').notNull(), // in cents
  yearlyPrice: integer('yearly_price').notNull(), // in cents
  maxProjects: integer('max_projects').default(-1), // -1 = unlimited
  maxMembers: integer('max_members').default(-1), // -1 = unlimited
  features: jsonb('features').$type<Record<string, boolean>>(), // { exports: true, customDomain: false, ... }
  createdAt: timestamp('created_at').default(sql`now()`).notNull(),
  updatedAt: timestamp('updated_at').default(sql`now()`).notNull(),
})

// Subscriptions table
export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  userId: text('user_id'), // User who owns the subscription
  orgId: text('org_id'), // Organization subscription (if org plan)
  planId: uuid('plan_id').notNull(), // Reference to plan
  stripeCustomerId: text('stripe_customer_id'),
  stripeSubscriptionId: text('stripe_subscription_id'),
  status: text('status').notNull(), // 'active', 'canceled', 'past_due', 'paused'
  currentPeriodEnd: timestamp('current_period_end'),
  canceledAt: timestamp('canceled_at'),
  createdAt: timestamp('created_at').default(sql`now()`).notNull(),
  updatedAt: timestamp('updated_at').default(sql`now()`).notNull(),
})

// Templates table (pre-made gallery templates)
export const templates = pgTable('templates', {
  id: text('id').primaryKey(), // e.g., 'school-admission-1'
  name: text('name').notNull(),
  description: text('description'),
  category: text('category').notNull(), // 'school', 'business', etc.
  thumbnail: text('thumbnail'),
  format: text('format').notNull(), // 'trifold-a4', etc.
  templateData: jsonb('template_data').$type<BrochureTemplate>().notNull(), // Full template structure
  primaryColor: text('primary_color'),
  secondaryColor: text('secondary_color'),
  accentColor: text('accent_color'),
  featured: boolean('featured').default(false), // Show prominently in gallery
  active: boolean('active').default(true),
  createdAt: timestamp('created_at').default(sql`now()`).notNull(),
  updatedAt: timestamp('updated_at').default(sql`now()`).notNull(),
})

// Type exports
export type UserProfile = typeof userProfile.$inferSelect
export type NewUserProfile = typeof userProfile.$inferInsert
export type UserPreferences = typeof userPreferences.$inferSelect
export type NewUserPreferences = typeof userPreferences.$inferInsert
export type Project = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
export type Plan = typeof plans.$inferSelect
export type NewPlan = typeof plans.$inferInsert
export type Subscription = typeof subscriptions.$inferSelect
export type NewSubscription = typeof subscriptions.$inferInsert
export type Template = typeof templates.$inferSelect
export type NewTemplate = typeof templates.$inferInsert
