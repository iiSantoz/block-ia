export interface Block { x: number; y: number; z: number; b: string; s: number }
export interface Step { title: string; text: string }
export interface RawStep extends Step { commands: string[] }
export interface Source { url: string; author?: string }
export interface Project {
  v: 1; id: string; title: string; summary: string;
  made: 'ia' | 'mao'; ground?: 'agua' | 'pedra'; /** aparece na aba Farms */ farm?: boolean; source?: Source; doubts?: string[];
  steps: Step[]; blocks: Block[];
}
