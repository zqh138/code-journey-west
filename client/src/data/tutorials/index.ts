export type { LangTutorial, TutorialLesson, TutorialMistake } from "./types";

import { pythonTutorial, javascriptTutorial, typescriptTutorial, javaTutorial } from "./group1";
import { cppTutorial, goTutorial, rustTutorial, csharpTutorial } from "./group2";
import { swiftTutorial, kotlinTutorial, phpTutorial, rubyTutorial } from "./group3";
import type { LangTutorial } from "./types";

export const ALL_TUTORIALS: LangTutorial[] = [
  pythonTutorial,
  javascriptTutorial,
  typescriptTutorial,
  javaTutorial,
  cppTutorial,
  goTutorial,
  rustTutorial,
  csharpTutorial,
  swiftTutorial,
  kotlinTutorial,
  phpTutorial,
  rubyTutorial,
];

export function getTutorial(langId: string): LangTutorial | undefined {
  return ALL_TUTORIALS.find(t => t.id === langId);
}
