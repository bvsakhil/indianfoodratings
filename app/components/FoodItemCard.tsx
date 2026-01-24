'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'

interface FoodItemCardProps {
  id: string
  name: string
  icon: string
  averageRating: number
  ratingCount: number
  userRating: number | null
  onRate: (rating: number) => void
}

export default function FoodItemCard({
  id,
  name,
  icon,
  averageRating,
  ratingCount,
  userRating,
  onRate
}: FoodItemCardProps) {
  const [hoveredRating, setHoveredRating] = useState(0)

  const handleStarClick = (rating: number) => {
    if (!userRating) {
      onRate(rating)
    }
  }

  return (
    <div className="flex justify-between items-center py-3 px-4 border-b border-dashed border-gray-300 last:border-b-0 hover:bg-gray-50 transition-colors">
      <div className="flex items-center space-x-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <h3 className="text-sm font-medium text-gray-800">{name}</h3>
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <span>
              {averageRating > 0 ? averageRating.toFixed(1) : 'No ratings yet'}
            </span>
            <span>•</span>
            <span>{ratingCount} {ratingCount === 1 ? 'rating' : 'ratings'}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        {userRating && (
          <span className="text-xs text-gray-500 mr-1">
            You rated: {userRating}★
          </span>
        )}
        <div className="flex">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`w-5 h-5 transition-all ${
                userRating
                  ? star <= userRating
                    ? 'text-yellow-500 cursor-default'
                    : 'text-gray-300 cursor-default'
                  : star <= hoveredRating
                  ? 'text-yellow-500 cursor-pointer'
                  : 'text-gray-300 cursor-pointer hover:text-yellow-400'
              }`}
              fill={
                userRating
                  ? star <= userRating
                    ? 'currentColor'
                    : 'none'
                  : star <= hoveredRating
                  ? 'currentColor'
                  : 'none'
              }
              onMouseEnter={() => !userRating && setHoveredRating(star)}
              onMouseLeave={() => !userRating && setHoveredRating(0)}
              onClick={() => handleStarClick(star)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
