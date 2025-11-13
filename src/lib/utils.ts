import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateEmployeeId() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const firstLetter = letters.charAt(Math.floor(Math.random() * letters.length));
  const secondLetter = letters.charAt(Math.floor(Math.random() * letters.length));
  const numbers = Math.floor(100 + Math.random() * 900);
  return `${firstLetter}${secondLetter}${numbers}`;
}
