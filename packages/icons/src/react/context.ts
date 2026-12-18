'use client';
import { createContext, createElement, useContext, type ReactNode } from 'react';
import type { IconProps } from '../core/types.js';

export interface DrawIconContextValue extends IconProps {
  className?: string;
  nonScalingStroke?: boolean;
}

const Ctx = createContext<DrawIconContextValue | null>(null);

/**
 * Defaults for every icon below it: Lucide's (size, color, strokeWidth,
 * absoluteStrokeWidth, className) and the draw options (trigger, duration, …).
 * Also exported as `LucideProvider`, so a Lucide app's provider keeps working.
 */
export function DrawIconProvider({ children, ...value }: DrawIconContextValue & { children?: ReactNode }) {
  return createElement(Ctx.Provider, { value }, children);
}

export const useDrawIconContext = (): DrawIconContextValue | null => useContext(Ctx);
