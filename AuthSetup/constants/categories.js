// constants/categories.js
export const CATEGORIES = [
  { id: 'entertainment', label: 'Entertainment', icon: '🎬', color: '#FF6B6B' },
  { id: 'sports', label: 'Sports', icon: '⚽', color: '#4ECDC4' },
  { id: 'fashion', label: 'Fashion', icon: '👗', color: '#FF8A80' },
  { id: 'technology', label: 'Technology', icon: '💻', color: '#536DFE' },
  { id: 'food', label: 'Food', icon: '🍕', color: '#FFB74D' },
  { id: 'travel', label: 'Travel', icon: '✈️', color: '#81C784' },
  { id: 'music', label: 'Music', icon: '🎵', color: '#BA68C8' },
  { id: 'gaming', label: 'Gaming', icon: '🎮', color: '#64B5F6' },
  { id: 'education', label: 'Education', icon: '📚', color: '#4DB6AC' },
  { id: 'fitness', label: 'Fitness', icon: '💪', color: '#FF7043' },
  { id: 'art', label: 'Art', icon: '🎨', color: '#F06292' },
  { id: 'comedy', label: 'Comedy', icon: '😂', color: '#FFD54F' },
  { id: 'lifestyle', label: 'Lifestyle', icon: '🌟', color: '#A1C181' },
  { id: 'business', label: 'Business', icon: '💼', color: '#90A4AE' },
  { id: 'news', label: 'News', icon: '📰', color: '#FF8A65' },
  { id: 'other', label: 'Other', icon: '📁', color: '#BDBDBD' }
];

export const getCategoryById = (id) => {
  return CATEGORIES.find(cat => cat.id === id) || CATEGORIES.find(cat => cat.id === 'other');
};
