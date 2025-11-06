import { ExperimentTypeMetadata } from '@/types';

export const EXPERIMENT_TYPES: ExperimentTypeMetadata[] = [
  {
    type: 'health',
    name: 'Health',
    description: 'Body & wellness experiments',
    icon: '💪',
    color: 'bg-green-500',
  },
  {
    type: 'productivity',
    name: 'Productivity',
    description: 'Work & time experiments',
    icon: '⚡',
    color: 'bg-blue-500',
  },
  {
    type: 'learning',
    name: 'Learning',
    description: 'Knowledge & skill experiments',
    icon: '📚',
    color: 'bg-purple-500',
  },
  {
    type: 'mindfulness',
    name: 'Mindfulness',
    description: 'Awareness & presence experiments',
    icon: '🧘',
    color: 'bg-indigo-500',
  },
  {
    type: 'social',
    name: 'Social',
    description: 'Connection & relationship experiments',
    icon: '💬',
    color: 'bg-pink-500',
  },
  {
    type: 'other',
    name: 'Other',
    description: 'Everything else',
    icon: '✨',
    color: 'bg-gray-500',
  },
];

export const DURATION_PRESETS = [
  { label: '3 days', value: 3 },
  { label: '7 days', value: 7 },
  { label: '14 days', value: 14 },
  { label: '30 days', value: 30 },
  { label: '90 days', value: 90 },
];

export const MOOD_OPTIONS = [
  { value: 'struggling', label: 'Struggling', emoji: '😔' },
  { value: 'neutral', label: 'Neutral', emoji: '😐' },
  { value: 'good', label: 'Good', emoji: '😊' },
  { value: 'great', label: 'Great', emoji: '🎉' },
];

export const STATUS_COLORS = {
  active: 'bg-green-100 text-green-800',
  completed: 'bg-blue-100 text-blue-800',
  abandoned: 'bg-yellow-100 text-yellow-800',
  archived: 'bg-gray-100 text-gray-800',
};
