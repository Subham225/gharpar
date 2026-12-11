import React from 'react';
import { Sprout, Zap, Truck, UtensilsCrossed, Sparkles, Layers, Tag } from 'lucide-react';
import { CategoryId, ServiceCategory } from '../types';

interface CategoryNavProps {
  categories: ServiceCategory[];
  selectedCategory: CategoryId | 'all';
  onSelectCategory: (id: CategoryId | 'all') => void;
  serviceCounts: Record<string, number>;
}

function getCategoryIcon(catId: string): React.ReactNode {
  switch (catId) {
    case 'gardening':
      return <Sprout className="w-4 h-4" />;
    case 'electrician':
      return <Zap className="w-4 h-4" />;
    case 'movers':
      return <Truck className="w-4 h-4" />;
    case 'food':
      return <UtensilsCrossed className="w-4 h-4" />;
    case 'househelp':
      return <Sparkles className="w-4 h-4" />;
    default:
      return <Tag className="w-4 h-4" />;
  }
}

export const CategoryNav: React.FC<CategoryNavProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  serviceCounts,
}) => {
  const navItems = [
    { id: 'all', label: 'All Services', icon: <Layers className="w-4 h-4" /> },
    ...categories.map((c) => ({
      id: c.id,
      label: c.name,
      icon: getCategoryIcon(c.id),
    })),
  ];

  return (
    <div className="sm:sticky sm:top-[61px] z-30 bg-white/95 backdrop-blur-md py-2.5 sm:py-3 border-b border-[#E5DBD0]">
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
          {navItems.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const count = serviceCounts[cat.id] || 0;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-[#FBF7F1] text-[#334155] hover:text-[#0F172A] hover:bg-[#F3ECE2] border border-[#E5DBD0]'
                }`}
              >
                <span className={isActive ? 'text-[#EA7B1E]' : 'text-[#0D949E]'}>
                  {cat.icon}
                </span>
                <span>{cat.label}</span>
                <span
                  className={`text-xs font-mono ml-0.5 ${
                    isActive ? 'text-slate-300' : 'text-[#64748B]'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
