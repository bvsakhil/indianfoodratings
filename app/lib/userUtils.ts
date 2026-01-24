// Utility functions for managing user identification

/**
 * Gets or creates a unique user ID stored in localStorage
 * This allows us to track "one rating per user per item" without authentication
 */
export function getUserId(): string {
  if (typeof window === 'undefined') return ''

  const USER_ID_KEY = 'food_rating_user_id'
  let userId = localStorage.getItem(USER_ID_KEY)

  if (!userId) {
    // Generate a simple UUID v4
    userId = 'user_' + Math.random().toString(36).substring(2) + Date.now().toString(36)
    localStorage.setItem(USER_ID_KEY, userId)
  }

  return userId
}
