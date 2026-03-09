import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * cn — Class Name Utility
 *
 * Merges Tailwind CSS classes safely, resolving conflicts via tailwind-merge
 * and handling conditional/falsy values via clsx.
 *
 * @example
 * cn('px-4 py-2', isActive && 'bg-blue-500', 'bg-red-500')
 * // → 'px-4 py-2 bg-blue-500'  (bg-red-500 is overridden by the later bg-blue-500)
 *
 * @param  {...import('clsx').ClassValue} inputs
 * @returns {string}
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}