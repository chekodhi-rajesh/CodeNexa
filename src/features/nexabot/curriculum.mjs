/**
 * 45-Day Python Quest curriculum map for CodeNexa.
 * Used to give NexaBot context about what level the learner is currently playing.
 */
export const CURRICULUM_DAYS = [
  { day: 1, phase: 'Quest 1: Python Basics', topic: 'Print, Comments & First Program' },
  { day: 2, phase: 'Quest 1: Python Basics', topic: 'Variables & Naming Rules' },
  { day: 3, phase: 'Quest 1: Python Basics', topic: 'Data Types (int, float, str, bool)' },
  { day: 4, phase: 'Quest 1: Python Basics', topic: 'User Input & Type Casting' },
  { day: 5, phase: 'Quest 1: Python Basics', topic: 'Arithmetic & Comparison Operators' },
  { day: 6, phase: 'Quest 1: Python Basics', topic: 'Strings & f-Strings' },
  { day: 7, phase: 'Quest 1: Python Basics', topic: 'String Methods & Slicing' },
  { day: 8, phase: 'Quest 2: Control Flow', topic: 'if, elif, else Decisions' },
  { day: 9, phase: 'Quest 2: Control Flow', topic: 'Logical Operators (and, or, not)' },
  { day: 10, phase: 'Quest 2: Control Flow', topic: 'Nested Conditions & Mini Quiz Game' },
  { day: 11, phase: 'Quest 2: Control Flow', topic: 'while Loops & Loop Conditions' },
  { day: 12, phase: 'Quest 2: Control Flow', topic: 'for Loops & range()' },
  { day: 13, phase: 'Quest 2: Control Flow', topic: 'break, continue & Loop Patterns' },
  { day: 14, phase: 'Quest 2: Control Flow', topic: 'Boss Challenge: Number Guessing Logic' },
  { day: 15, phase: 'Quest 3: Data Structures', topic: 'Lists & Indexing' },
  { day: 16, phase: 'Quest 3: Data Structures', topic: 'List Methods (append, pop, sort)' },
  { day: 17, phase: 'Quest 3: Data Structures', topic: 'Tuples & Immutability' },
  { day: 18, phase: 'Quest 3: Data Structures', topic: 'Sets & Unique Collections' },
  { day: 19, phase: 'Quest 3: Data Structures', topic: 'Dictionaries (Key-Value Pairs)' },
  { day: 20, phase: 'Quest 3: Data Structures', topic: 'Nested Lists & Dictionaries' },
  { day: 21, phase: 'Quest 3: Data Structures', topic: 'List Comprehensions' },
  { day: 22, phase: 'Quest 4: Functions & Modules', topic: 'Defining Functions with def' },
  { day: 23, phase: 'Quest 4: Functions & Modules', topic: 'Parameters, Return Values & Defaults' },
  { day: 24, phase: 'Quest 4: Functions & Modules', topic: '*args, **kwargs & Variable Scope' },
  { day: 25, phase: 'Quest 4: Functions & Modules', topic: 'Lambda Functions & map/filter' },
  { day: 26, phase: 'Quest 4: Functions & Modules', topic: 'Built-in Modules (random, math, datetime)' },
  { day: 27, phase: 'Quest 4: Functions & Modules', topic: 'Creating Custom Modules' },
  { day: 28, phase: 'Quest 4: Functions & Modules', topic: 'Boss Challenge: RPG Inventory System' },
  { day: 29, phase: 'Quest 5: Errors & Files', topic: 'Understanding Tracebacks & Common Errors' },
  { day: 30, phase: 'Quest 5: Errors & Files', topic: 'try, except, else & finally' },
  { day: 31, phase: 'Quest 5: Errors & Files', topic: 'Raising Custom Exceptions' },
  { day: 32, phase: 'Quest 5: Errors & Files', topic: 'Reading & Writing Text Files' },
  { day: 33, phase: 'Quest 5: Errors & Files', topic: 'Working with JSON & CSV Data' },
  { day: 34, phase: 'Quest 5: Errors & Files', topic: 'Debugging Strategies & Assertions' },
  { day: 35, phase: 'Quest 6: Object-Oriented Python', topic: 'Classes & Objects' },
  { day: 36, phase: 'Quest 6: Object-Oriented Python', topic: '__init__ & Instance Attributes' },
  { day: 37, phase: 'Quest 6: Object-Oriented Python', topic: 'Methods & Class Attributes' },
  { day: 38, phase: 'Quest 6: Object-Oriented Python', topic: 'Inheritance & super()' },
  { day: 39, phase: 'Quest 6: Object-Oriented Python', topic: 'Encapsulation & Dunder Methods' },
  { day: 40, phase: 'Quest 6: Object-Oriented Python', topic: 'Boss Challenge: Battle Hero Classes' },
  { day: 41, phase: 'Quest 7: Capstone & Real-World Python', topic: 'Virtual Environments & pip Packages' },
  { day: 42, phase: 'Quest 7: Capstone & Real-World Python', topic: 'Working with APIs & JSON' },
  { day: 43, phase: 'Quest 7: Capstone & Real-World Python', topic: 'Writing Unit Tests with unittest/pytest' },
  { day: 44, phase: 'Quest 7: Capstone & Real-World Python', topic: 'Clean Code & Refactoring' },
  { day: 45, phase: 'Quest 7: Capstone & Real-World Python', topic: 'Final Boss: Build Your Complete Python Project' },
];

/**
 * Look up curriculum info for a specific day (1-45).
 * Returns null if day is omitted or out of range.
 */
export function getDayInfo(day) {
  if (typeof day !== 'number' || !Number.isInteger(day) || day < 1 || day > 45) {
    return null;
  }
  return CURRICULUM_DAYS[day - 1] ?? null;
}
