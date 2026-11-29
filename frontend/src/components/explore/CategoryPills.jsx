import React from 'react';
import { 
  FiGlobe, 
  FiCpu, 
  FiMapPin, 
  FiCoffee, 
  FiSmile, 
  FiImage, 
  FiActivity, 
  FiBookOpen, 
  FiLayers 
} from 'react-icons/fi';
import { IoFastFoodOutline } from 'react-icons/io5';
import { GiFruitBowl } from 'react-icons/gi';

export const CATEGORIES = [
  { name: 'All', icon: FiLayers, color: 'from-violet-600 to-indigo-600' },
  { name: 'Education', icon: FiBookOpen, color: 'from-emerald-500 to-teal-600' },
  { name: 'Sports', icon: FiActivity, color: 'from-amber-500 to-orange-600' },
  { name: 'Fruits', icon: GiFruitBowl, color: 'from-lime-500 to-green-600' },
  { name: 'World', icon: FiGlobe, color: 'from-cyan-500 to-blue-600' },
  { name: 'India', icon: FiMapPin, color: 'from-orange-500 to-rose-600' },
  { name: 'Technology', icon: FiCpu, color: 'from-blue-600 to-violet-600' },
  { name: 'Travel', icon: FiMapPin, color: 'from-sky-500 to-indigo-600' },
  { name: 'Food', icon: IoFastFoodOutline, color: 'from-rose-500 to-pink-600' },
  { name: 'Lifestyle', icon: FiCoffee, color: 'from-fuchsia-500 to-purple-600' },
  { name: 'Art', icon: FiImage, color: 'from-pink-500 to-rose-600' }
];

export default function CategoryPills({ selectedCategory, onSelectCategory }) {
  return (
    <div className="flex gap-2.5 overflow-x-auto pb-3 pt-1 scrollbar-none scroll-smooth">
      {CATEGORIES.map((cat) => {
        const isActive = (selectedCategory === cat.name) || (!selectedCategory && cat.name === 'All');
        const Icon = cat.icon;

        return (
          <button
            key={cat.name}
            onClick={() => onSelectCategory(cat.name === 'All' ? '' : cat.name)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-xs shrink-0 transition-all ${
              isActive
                ? `bg-gradient-to-r ${cat.color} text-white shadow-md shadow-violet-500/20 scale-105`
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-850'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
