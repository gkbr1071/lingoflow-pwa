import React, { useState } from 'react';
import { Volume2, Snail } from 'lucide-react';
import { speakText } from '../../services/speechService';
import { useAppStore } from '../../hooks/useAppStore';

interface SpeakButtonProps {
  text: string;
  rate?: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  variant?: 'primary' | 'subtle' | 'slow';
  className?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  rate = 1.0,
  size = 'md',
  label,
  variant = 'subtle',
  className = '',
}) => {
  const { accent } = useAppStore();
  const [speaking, setSpeaking] = useState(false);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    speakText({
      text,
      accent,
      rate,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  const sizeClasses = {
    sm: 'h-8 px-2.5 text-xs gap-1.5',
    md: 'h-9 px-3 text-xs font-medium gap-1.5',
    lg: 'h-11 px-4 text-sm font-semibold gap-2',
  }[size];

  const variantClasses =
    variant === 'primary'
      ? 'bg-brand-600 hover:bg-brand-700 active:scale-95 text-white shadow-sm'
      : variant === 'slow'
        ? 'bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:hover:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800/60 active:scale-95'
        : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 active:scale-95';

  const Icon = rate < 0.9 ? Snail : Volume2;

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={label ?? (rate < 0.9 ? 'Yavaş dinle (0.7x)' : 'Sesli dinle')}
      title={rate < 0.9 ? '0.7x Yavaş Dinle' : 'Normal Hızda Dinle'}
      className={`inline-flex items-center justify-center rounded-xl transition-all ${sizeClasses} ${variantClasses} ${
        speaking ? 'ring-2 ring-brand-500 ring-offset-1 dark:ring-offset-slate-900' : ''
      } ${className}`}
    >
      <Icon className={`${size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} ${speaking ? 'animate-pulse' : ''}`} />
      {label && <span>{label}</span>}
    </button>
  );
};
