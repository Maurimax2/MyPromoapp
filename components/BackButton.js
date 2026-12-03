'use client';
import { useRouter } from 'next/navigation';
import Icon from './Icon';
import { useT } from '@/components/Lang';

/**
 * The way back: the screen the student came from, as they left it. Every back
 * arrow in the app uses this (owner, 2026-12-03: a back that was a link to a
 * parent screen landed on الدراسة from the flashcards). `fallback` is for a
 * screen opened straight from a link.
 */
export function useBack(fallback) {
  const router = useRouter();
  return () => {
    if (window.history.length > 1) router.back();
    else router.replace(fallback);
  };
}

export default function BackButton({ fallback = '/archive', className = 'icobtn', size = 18 }) {
  const t = useT();
  const back = useBack(fallback);
  return (
    <button type="button" className={className} aria-label={t('رجوع')} onClick={back}>
      <Icon name="chevR" size={size} />
    </button>
  );
}
