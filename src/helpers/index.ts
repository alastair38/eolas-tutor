import type { CollectionEntry } from "astro:content";
import { getCollection } from "astro:content";

export const getSections = async () => {
  const sections: CollectionEntry<'docs'>[] = await getCollection('docs', ({ id }: {id: string}) => id.split('/').length === 1);
  return sections;
};

export const getTopics = async () => {
  const topics: CollectionEntry<'docs'>[] = await getCollection('docs', ({ id }: {id: string}) => id.split('/').length === 2);
  return topics;
};

export const getDocs = async () => {
  const docs: CollectionEntry<'docs'>[] = await getCollection('docs', ({ id }: { id: string }) => id.split('/').length === 3);
  return docs;
}

export const getQuizzes = async () => {
  const quizzes: CollectionEntry<'quiz'>[] = await getCollection('quiz');
  return quizzes;
}


export const getTopicDocs = async (topic: string) => {
  const docs: CollectionEntry<'docs'>[] = await getCollection('docs', ({ id }: { id: string }) => id.includes(`/${topic}/`) && id.split('/').length === 3);
  return docs;
}

export const getTopicDocsCount = async () => {
  const docs = await getDocs();
  const simplifiedDocs = docs.map(doc => doc.id.substring(0, doc.id.lastIndexOf('/')));
  const docsByTopicCount = simplifiedDocs.reduce<Record<string, number>>((acc, val) => {
    acc[val] = (acc[val] || 0) + 1;
    return acc;
  }, {});
  return docsByTopicCount;
}

export const getSectionTopics = async (currentSection: string) => {
  const topics: CollectionEntry<'docs'>[] = await getCollection('docs', ({ id }: {id: string}) => id.includes(`${currentSection}/`) && id.split('/').length === 2);
  return topics;
};

export const getFlashcards = async () => {
  const flashcards: CollectionEntry<'flashcards'>[] = await getCollection('flashcards');
  return flashcards;
};

export const getTopicFlashcards = async (currentTopic: string) => {
  const flashcards: CollectionEntry<'flashcards'>[] = await getCollection('flashcards', (card) => card.data.topic.id === currentTopic);
  return flashcards;
};

export const getSectionFlashcards = async (currentSection: string) => {
  const flashcards: CollectionEntry<'flashcards'>[] = await getCollection('flashcards', (card) => card.data.section.id === currentSection);
  return flashcards;
};

export const getTopicQuizzes = async (currentTopic: string) => {
  const quizzes: CollectionEntry<'quiz'>[] = await getCollection('quiz', (quiz) => quiz.data.topic.id === currentTopic);
  return quizzes;
};

export const getSectionQuizzes = async (currentSection: string) => {
    const quizzes: CollectionEntry<'quiz'>[] = await getCollection('quiz', (quiz) => quiz.data.section.id === currentSection);
    return quizzes;
};

export const filterSectionTopics = (currentSection: string, topics: CollectionEntry<'docs'>[]) => topics.filter(topic => topic.id.includes(currentSection));

export const quizCountBySection = async () => {
  const filteredQuizzes: CollectionEntry<'quiz'>['id'][] = [];
  const quizzes = await getQuizzes();

  quizzes.map((quiz) => {
    filteredQuizzes.push(quiz.data.section.id)
  })

  const countsMap: Map<string, number> = filteredQuizzes.reduce((acc, val) => {
    acc.set(val, (acc.get(val) || 0) + 1);
    return acc;
  }, new Map());

  return Array.from(countsMap);
}

export const topicCountBySection = async () => {
  const filteredDocs: CollectionEntry<'docs'>['id'][] = [];
  const docs = await getDocs();

  docs.map((doc) => {
   const lastIndex = doc.id.lastIndexOf('/')
   filteredDocs.push(doc.id.substring(0, lastIndex))
  })

  const countsMap: Map<string, number> = filteredDocs.reduce((acc, val) => {
    acc.set(val, (acc.get(val) || 0) + 1);
    return acc;
  }, new Map());

  return Array.from(countsMap);
}

export const flashcardCountBySection = async () => {
  const filteredFlashcards: string[] = [];
  const flashcards = await getFlashcards();

  flashcards.map((card) => {
    filteredFlashcards.push(card.data.section.id)
  })

  const countsMap = filteredFlashcards.reduce((acc, val) => {
    acc.set(val, (acc.get(val) || 0) + 1);
    return acc;
  }, new Map());

  return Array.from(countsMap);
}
