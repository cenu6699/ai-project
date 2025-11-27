# VibeEngine - Project Architecture & Context

## 1. Project Identity
**Name:** VibeEngine (V1)
**Type:** Browser-based Image Processor (Single Page App)
**Core Philosophy:** 1. Stateless (Input -> Function -> Output).
2. Client-side sovereignty (No backend processing).
3. Performance (Web Workers for heavy math).

## 2. Tech Stack Constraints
* **Framework:** Next.js 14+ (App Router).
* **Language:** TypeScript (Strict mode).
* **UI System:** Tailwind CSS + shadcn/ui.
* **State:** React Context or Zustand (Keep it minimal).
* **Graphics:** Canvas 2D API (wrapped in Web Workers).

## 3. Directory Structure (Enforced)
/src
  /app          # Next.js App Router
  /components
    /ui         # shadcn primitives
    /editor     # Custom editor components (Canvas, Controls)
  /core
    /engine     # Pure math functions for image manipulation
    /workers    # Web Worker entry points
  /lib          # Utilities
  /types        # Global type definitions

## 4. Key Data Models (Source of Truth)

### The Effect Interface
All effects must implement this strictly to allow hot-swapping.
```typescript
export interface EffectDefinition {
  id: string; // e.g., 'halftone'
  name: string; // e.g., 'Halftone'
  description: string;
  parameters: EffectParam[];
  // The worker function name to invoke
  workerHandler: string; 
}

export interface EffectParam {
  id: string;
  label: string;
  type: 'slider' | 'toggle' | 'select' | 'color';
  defaultValue: any;
  min?: number;
  max?: number;
  step?: number;
  options?: { label: string; value: string }[];
}