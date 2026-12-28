import React from 'react';
import {
  BedDouble,
  BookOpen,
  Compass,
  Heart,
  Home,
  Moon,
  Sun,
  Sunrise,
} from 'lucide-react';
import type { AdhkarCategory } from '../domain/models';

export const CategoryIcon: React.FC<{
  name: AdhkarCategory['iconName'];
  className?: string;
}> = ({ name, className = 'h-5 w-5' }) => {
  switch (name) {
    case 'sun':
      return <Sun className={className} aria-hidden="true" />;
    case 'moon':
      return <Moon className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'bed':
      return <BedDouble className={className} aria-hidden="true" />;
    case 'sunrise':
      return <Sunrise className={className} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'heart':
      return <Heart className={className} aria-hidden="true" />;
    case 'home':
      return <Home className={className} aria-hidden="true" />;
  }
};
