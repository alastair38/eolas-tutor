// db.ts
import { Dexie, type EntityTable } from "dexie"
import { getAllQuestionStatuses } from '@helpers/quiz';

interface Quiz {
  id: string
  totalMarks: number
  currentScore: number
}

interface QuestionStatus {
  id: string
  completed: boolean
  correct: boolean | null
  quizId: string
  quizTitle: string
  quizTopic?: string
  correctTotal: number
  incorrectTotal: number
  percentage: number
}

interface QuizHistory {
  id: string;
  score: number
  percentage: number
  date: string
  quizId: string
  quizTitle: string
  quizTopic?: string
}

interface Flashcard {
  id: string
  ease: 'easy' | 'medium' | 'hard'
  answered?: boolean
  lastUpdated?: string
}

interface PageProgress {
  id: string
  completed: boolean
  topicId: string
}

interface TopicProgress {
  id: string
  pages: number
  percentage: number
}

const db = new Dexie("EolasDatabase") as Dexie & {
  quizzes: EntityTable<Quiz, "id">
  flashcards: EntityTable<Flashcard, "id">
  progress: EntityTable<PageProgress, "id">
  questions: EntityTable<QuestionStatus, "id">
  quizHistory: EntityTable<QuizHistory, "id">
  topicProgress: EntityTable<TopicProgress, "id">
}

// Schema declaration:
db.version(1).stores({
  quizzes: "id, totalMarks, currentScore, progress, history", // primary key "id" (for the runtime!)
  flashcards: "id, ease, answered, lastUpdated",
  progress: "id, completed, topicId",
  questions: "id, completed, correct, quizId, quizTitle, quizTopic, correctTotal, incorrectTotal, percentage",
  quizHistory: "id, score, percentage, date, quizId, quizTitle, quizTopic",
  topicProgress: "id, pages, percentage",
})

export const getFlashcards = async () => {
  const allFlashcards = await db.flashcards.orderBy("id").toArray();
  return allFlashcards;
}

export const getFlashcard = async (id: string) => {
  const flashcard = await db.flashcards.where('id').equals(id).toArray();
  return flashcard as Flashcard[];
}

export const getPageProgress = async (id: string) => {
  const progress = await db.progress.where('id').equals(id).toArray();
  return progress;
}

export const getTopicPagesProgress = async (topicId: string) => {
  const topicPagesProgress = await db.progress.where('topicId').equals(topicId).toArray();
  return topicPagesProgress;
}

export const getAllTopicsProgress = async () => {
  const allTopicsProgress = await db.topicProgress.toArray();
  return allTopicsProgress;
}

export const getTopicProgress = async (id: string) => {
  const topicProgress = await db.topicProgress.where('id').equals(id).toArray();
  return topicProgress;
}

export const updateTopicProgress = async (id: string, pages: number, addition?: boolean) => {
  const currentTopicProgress = await getTopicPagesProgress(id);
  const topicProgressExists = await getTopicProgress(id);
  const currentCompleted = (currentTopicProgress.filter(topic => topic.completed === true).length / pages * 100);
  const percentageDisplay = document.getElementById('percentage');
  percentageDisplay!.textContent = currentCompleted.toString() + '%';
 // console.log("CTP: ", currentTopicProgress, currentCompleted);
  topicProgressExists.length > 0
    ? await db.topicProgress.update(id, { pages: pages, percentage: Number(currentCompleted) })
    : await db.topicProgress.add({ id: id, pages: pages, percentage: Number(currentCompleted) })
}

// FLASHCARDS

export const updateFlashcard = async (id: Flashcard['id'], ease: Flashcard['ease'], answered?: Flashcard['answered']) => {
  const flashcardExists = await getFlashcard(id);
  const date = new Date().toISOString();
  flashcardExists.length > 0
    ? await db.flashcards.update(id, { ease: ease, answered: answered, lastUpdated: date })
    : await db.flashcards.add({ id: id, ease: ease, answered: answered, lastUpdated: date })
}

export const setFlashcardProgress = async () => {
  const allFlashcards = await getFlashcards();
  document.querySelectorAll<HTMLElement>('[data-block="flashcard"]').forEach((el): void => {
    const flashcardId = el.dataset.id;
    const flashcardMeta = allFlashcards.filter(flashcard => flashcard.id === flashcardId);
    flashcardMeta.length > 0 && flashcardMeta[0].answered === true && el.classList.add('answered');
    el.dataset.ease = flashcardMeta.length > 0 && flashcardMeta[0].ease ? flashcardMeta[0].ease : 'medium';
  });
};

export const resetFlashcardProgress = async () => {
  const allFlashcards = await getFlashcards();
  console.log(allFlashcards);
  allFlashcards.map(async flashcard => {
    await db.flashcards.update(flashcard.id, { answered: false })
  });

  document.querySelectorAll<HTMLElement>('[data-block="flashcard"]').forEach((el): void => {
   el.classList.remove('answered');
  });
};

export const updateFlashcardProgress = async () => {
  const allFlashcards = await getFlashcards();
  document.querySelectorAll<HTMLElement>('[data-block="flashcard"] [data-action]').forEach((el): void => {
    el.addEventListener('click', async (el) => {
      const flashcardId = (el.target as HTMLElement).dataset.flashcardId;
      const flashcardMeta = allFlashcards.filter(flashcard => flashcard.id === flashcardId);
      (document.querySelector(`[data-id="${flashcardId}"]`) as HTMLElement).classList.toggle('answered');
      const ease = (el.target as HTMLElement).dataset.action as Flashcard['ease'];
      const date = new Date().toISOString();
      //localStorage.setItem(`${flashcardId}-flashcard`!, ease!);
      (document.querySelector(`[data-id="${flashcardId}"]`) as HTMLElement).dataset.ease = ease;
      flashcardMeta.length > 0
        ? await db.flashcards.update(flashcardMeta[0].id, { ease: ease, answered: true, lastUpdated: date })
        : await db.flashcards.add({ id: flashcardId, ease: ease, answered: true, lastUpdated: date })
    })
  });
};

export const updatePageProgress = async (id: PageProgress['id'], completed: PageProgress['completed'], topic: PageProgress['topicId']) => {
  const progressExists = await getPageProgress(id);
  progressExists.length > 0
    ? await db.progress.update(id, { completed: completed, topicId: topic })
    : await db.progress.add({ id: id, completed: completed, topicId: topic })
}

export const pagesListProgress = (topicId: string): void => {
  document.querySelectorAll<HTMLElement>('li [data-pageid]').forEach((el): void => {
    const pageId = el.dataset.pageid;                                  // string | undefined
    const status = pageId ? localStorage.getItem(pageId) : null;       // string | null
    el.dataset.pageStatus = pageId !== undefined && status === 'true' ? 'true' : 'false';
  });
};

export const setPageProgress = async () => {
  const page = document.querySelector('[data-completed]') as HTMLElement;
  const topicLength = page && Number(page.getAttribute('data-topic-pages'));
  const pageId = page && page.dataset.pageid;
  const topicId = pageId && pageId.substring(0, pageId.lastIndexOf('/'));
  const pageProgress = await getPageProgress(pageId!)
  page && pageProgress.length > 0 && page.setAttribute('data-completed', pageProgress[0].completed.toString());

  page?.addEventListener('click', async () => {
    const updatedStatus = document.querySelector('[data-completed]') as HTMLElement;
    const updatedTopicProgress = document.querySelector(`li [data-pageid="${pageId}"]`) as HTMLElement;
    const newStatus = updatedStatus!.dataset.completed === "false";
    pageId && topicId && await updatePageProgress(pageId, newStatus, topicId);
    pageId && topicId && await updateTopicProgress(topicId, topicLength);
    page && page.setAttribute('data-completed', newStatus.toString());
    page && updatedTopicProgress.setAttribute('data-page-status', newStatus.toString())
  })
}

// Sets page progress in PagesNavigation.astro
export const pagesProgress = async () => {
  // get all pages from the progress db table
  const pagesProgress = await db.progress.toArray();
  document.querySelectorAll<HTMLElement>('li [data-pageid]').forEach((el): void => {
    const pageId = el.dataset.pageid;
    // filter pagesProgress for each of the matching page ids
    const pageMeta = pagesProgress.filter(page => page.id === pageId);
    // set pageStatus attribute to true / false
    el.dataset.pageStatus = pageMeta.length > 0 && pageMeta[0].completed === true ? 'true' : 'false';
  });
};

export const createProgressList = async () => {
  // get all localStorage items for domain and filter to only show topic progress
  const allTopics = await getAllTopicsProgress()
  const allQuizzes = await db.quizHistory.orderBy("id").toArray();
  const allQuestions = await getAllQuestionStatuses()

  console.log(allQuestions)

  const progressList = document.querySelector('#topic-progress');
  const quizList = document.querySelector('#quiz-progress');
  const questionList = document.querySelector('#question-progress');

  allTopics.map(item => {
    const li = document.createElement('li');
    li.innerHTML =
      `<label class="grid border-b border-b-muted py-2 grid-cols-2 gap-6 items-center capitalize">
        <a href="/${item.id}" class="flex font-bold items-center hover:opacity-50 focus-visible:opacity-50 duration-200 transition-opacity w-fit">
          <span>${item.id.split('/')[0].replace("-", " ")}</span>
          <svg class="h-8 w-8 p-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m9 18l6-6l-6-6" />
          </svg>
          <span>${item.id.split('/')[1].replace("-", " ")}</span>
        </a>
        <div class="flex items-center gap-6">
          <span class="w-16 text-center px-3 py-1 rounded-full bg-muted-light text-sm">${item.percentage}%</span>
          <progress max="100" value="${item.percentage}">
              ${item.percentage} %
          </progress>
        </div>
      </label>`;
    progressList!.append(li);
  })

  allQuizzes.map(item => {
    const li = document.createElement('li');
    li.innerHTML =
      `<label class="grid border-b border-b-muted py-2 grid-cols-2 gap-6 items-center capitalize">
        <a href="/quizzes/${item.quizTopic}/${item.quizId}" class="flex font-bold items-center hover:opacity-50 focus-visible:opacity-50 duration-200 transition-opacity w-fit">
          <span>${item.quizTitle}</span>
          <svg class="h-8 w-8 p-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m9 18l6-6l-6-6" />
          </svg>
          <span>${item.quizTopic}</span>
        </a>
        <div class="flex items-center gap-6">
          <span class="w-16 text-center px-3 py-1 rounded-full bg-muted-light text-sm">${item.percentage}%</span>
          <progress max="100" value="${item.percentage}">
              ${item.percentage} %
          </progress>
        </div>
      </label>`;
    quizList!.append(li);
  })

  allQuestions.map(item => {
    const li = document.createElement('li');
    li.innerHTML =
      `<label class="grid border-b border-b-muted py-2 grid-cols-2 gap-6 items-center capitalize">
        <a href="/quizzes/${item.quizTopic}/${item.quizId}" class="flex font-bold items-center hover:opacity-50 focus-visible:opacity-50 duration-200 transition-opacity w-fit">
          <span>${item.quizTitle}</span>
          <svg class="h-8 w-8 p-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m9 18l6-6l-6-6" />
          </svg>
          <span>${item.quizTopic}</span>
          <svg class="h-8 w-8 p-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m9 18l6-6l-6-6" />
          </svg>
          <span>Q${Number(item.id) + 1}</span>
        </a>
        <div class="flex items-center gap-6">
          <span class="w-16 text-center px-3 py-1 rounded-full bg-muted-light text-sm">${item.percentage}%</span>
          <progress max="100" value="${item.percentage}">
              ${item.percentage} %
          </progress>
        </div>
      </label>`;
    questionList!.append(li);
  })
}

export type { Quiz, Flashcard, PageProgress, QuestionStatus, QuizHistory }
export { db }
