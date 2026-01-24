'use client'

import { useState, useEffect } from 'react'
import { Plus, Info } from 'lucide-react'
import FoodItemCard from './FoodItemCard'
import AddFoodModal from './AddFoodModal'
import { supabase } from './supabaseClient'
import { getUserId } from '../lib/userUtils'

interface FoodItem {
  id: string
  name: string
  icon: string
  average_rating: number
  rating_count: number
}

interface UserRating {
  food_item_id: string
  rating: number
}

export default function SimpleFoodList() {
  const [foodItems, setFoodItems] = useState<FoodItem[]>([])
  const [userRatings, setUserRatings] = useState<Map<string, number>>(new Map())
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [userId, setUserId] = useState<string>('')

  // Initialize user ID
  useEffect(() => {
    setUserId(getUserId())
  }, [])

  // Fetch food items and user ratings
  useEffect(() => {
    if (!userId) return
    fetchFoodItems()
    fetchUserRatings()
  }, [userId])

  const fetchFoodItems = async () => {
    try {
      setIsLoading(true)

      // Fetch all food items with their ratings
      const { data: items, error: itemsError } = await supabase
        .from('food_items')
        .select('*')
        .order('created_at', { ascending: true })

      if (itemsError) throw itemsError

      // Fetch ratings for each food item
      const { data: ratings, error: ratingsError } = await supabase
        .from('ratings')
        .select('food_item_id, rating')

      if (ratingsError) throw ratingsError

      // Calculate average ratings and counts
      const ratingsMap = new Map<string, { sum: number; count: number }>()

      ratings?.forEach((rating: { food_item_id: string; rating: number }) => {
        const current = ratingsMap.get(rating.food_item_id) || { sum: 0, count: 0 }
        ratingsMap.set(rating.food_item_id, {
          sum: current.sum + rating.rating,
          count: current.count + 1
        })
      })

      // Combine items with their ratings
      const itemsWithRatings = items?.map((item: any) => {
        const ratingData = ratingsMap.get(item.id) || { sum: 0, count: 0 }
        return {
          id: item.id,
          name: item.name,
          icon: item.icon || '🍽️',
          average_rating: ratingData.count > 0 ? ratingData.sum / ratingData.count : 0,
          rating_count: ratingData.count
        }
      }) || []

      // Sort by average rating (highest first), then by rating count
      itemsWithRatings.sort((a, b) => {
        if (b.average_rating !== a.average_rating) {
          return b.average_rating - a.average_rating
        }
        return b.rating_count - a.rating_count
      })

      setFoodItems(itemsWithRatings)
    } catch (error) {
      console.error('Error fetching food items:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchUserRatings = async () => {
    try {
      const { data, error } = await supabase
        .from('ratings')
        .select('food_item_id, rating')
        .eq('user_id', userId)

      if (error) throw error

      const ratingsMap = new Map<string, number>()
      data?.forEach((rating: UserRating) => {
        ratingsMap.set(rating.food_item_id, rating.rating)
      })

      setUserRatings(ratingsMap)
    } catch (error) {
      console.error('Error fetching user ratings:', error)
    }
  }

  const handleRate = async (foodItemId: string, rating: number) => {
    try {
      // Check if user already rated this item
      if (userRatings.has(foodItemId)) {
        alert('You have already rated this item!')
        return
      }

      // Insert rating into database
      const { error } = await supabase
        .from('ratings')
        .insert({
          food_item_id: foodItemId,
          user_id: userId,
          rating: rating
        })

      if (error) throw error

      // Update local state
      const newRatings = new Map(userRatings)
      newRatings.set(foodItemId, rating)
      setUserRatings(newRatings)

      // Refresh food items to update averages
      await fetchFoodItems()
    } catch (error) {
      console.error('Error submitting rating:', error)
      alert('Failed to submit rating. Please try again.')
    }
  }

  const handleAddFood = async (name: string) => {
    try {
      const { data, error } = await supabase
        .from('food_items')
        .insert({
          name: name,
          icon: '🍽️'
        })
        .select()

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          alert('This food item already exists!')
        } else {
          throw error
        }
        return
      }

      // Refresh the list
      await fetchFoodItems()
    } catch (error) {
      console.error('Error adding food item:', error)
      alert('Failed to add food item. Please try again.')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between py-2 border-b border-dashed border-gray-300">
        <div className="flex items-center gap-2 text-gray-600">
          <Info className="w-4 h-4" />
          <span className="text-xs">Rate food items from 1-5 stars (you can only rate once per item)</span>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium transition-colors text-gray-600 hover:bg-gray-100 border border-gray-300"
        >
          <Plus size={16} />
          <span>Add Food</span>
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-gray-500">Loading food items...</div>
      ) : foodItems.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No food items yet. Be the first to add one!
        </div>
      ) : (
        <div className="space-y-1">
          {foodItems.map((item) => (
            <FoodItemCard
              key={item.id}
              id={item.id}
              name={item.name}
              icon={item.icon}
              averageRating={item.average_rating}
              ratingCount={item.rating_count}
              userRating={userRatings.get(item.id) || null}
              onRate={(rating) => handleRate(item.id, rating)}
            />
          ))}
        </div>
      )}

      <AddFoodModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddFood}
      />
    </div>
  )
}
