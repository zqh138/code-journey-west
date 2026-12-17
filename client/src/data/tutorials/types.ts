export type TutorialMistake = { title: string; desc: string };

export type TutorialLesson = {
  id: string;
  title: string;
  concept: string;
  tips: string[];
  mistakes: TutorialMistake[];
  code: string;
  codeLang: string;
  exercises: string[];
  summary: string[];
};

export type LangTutorial = {
  id: string;
  icon: string;
  name: string;
  color: string;
  lessons: TutorialLesson[];
};
