import { db, getAllTopicsProgress } from '@helpers/db';
import { getAllQuestionStatuses } from '@helpers/quiz';

export const createTopicsProgressList = async () => {

  const allTopics = await getAllTopicsProgress();
  const progressList = document.querySelector('#topic-progress');

  allTopics.map(item => {
    const li = document.createElement('li');
    li.innerHTML =
      `<label class="grid border-b border-b-muted py-2 grid-cols-2 gap-12 items-center capitalize">
        <a href="/${item.id}" class="flex font-bold items-center hover:opacity-50 focus-visible:opacity-50 duration-200 transition-opacity w-fit">
          <span>${item.id.split('/')[0].replace("-", " ")}</span>
          <svg class="h-8 w-8 p-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m9 18l6-6l-6-6" />
          </svg>
          <span>${item.id.split('/')[1].replace("-", " ")}</span>
        </a>
        <div class="flex items-center gap-6">
          <progress max="100" value="${item.percentage}">
              ${item.percentage} %
          </progress>
          <span class="w-16 text-center flex items-center px-3 py-1 rounded-full bg-muted-light text-sm">
            ${item.percentage}%
          </span>
        </div>
      </label>`;
    progressList!.append(li);
  })
}

export const createQuizzesProgressList = async () => {

  const allQuizzes = await db.quizHistory.orderBy("id").toArray();
  const quizList = document.querySelector('#quiz-progress');

  allQuizzes.map(item => {
    const li = document.createElement('li');
    const date = new Date(item.date).toLocaleDateString('en-GB', {year: 'numeric', month: 'short', day: 'numeric' })
    li.innerHTML =
      `<label class="grid border-b border-b-muted py-2 relative grid-cols-2 gap-12 items-center capitalize">
        <a href="/quizzes/${item.quizTopic}/${item.quizId}" class="flex font-bold items-center hover:opacity-50 focus-visible:opacity-50 duration-200 transition-opacity w-full">
          <span>${item.quizTitle}</span>
          <svg class="h-8 w-8 p-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m9 18l6-6l-6-6" />
          </svg>
          <span>${item.quizTopic}</span>
          <span class="ml-auto bg-muted-light px-3 py-1 rounded-md text-xs">${date}</span>
        </a>
        <div class="flex items-center gap-6">
          <progress max="100" value="${item.percentage}">
              ${item.percentage} %
          </progress>
          <span class="w-16 text-center px-2 py-1 rounded-full bg-muted-light text-sm">
            ${item.percentage}%
          </span>
        </div>
      </label>`;
    quizList!.append(li);
  })
}

export const createQuestionsProgressList = async () => {

  const allQuestions = await getAllQuestionStatuses();
  const questionList = document.querySelector('#question-progress');

  allQuestions.map(item => {
    const li = document.createElement('li');
    li.innerHTML =
      `<label class="grid border-b border-b-muted py-2 grid-cols-2 gap-12 items-center capitalize">
        <a href="/quizzes/${item.quizTopic}/${item.quizId}" class="flex font-bold items-center hover:opacity-50 focus-visible:opacity-50 duration-200 transition-opacity w-fit">
          <span>${item.quizTitle}</span>
          <svg class="h-8 w-8 p-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m9 18l6-6l-6-6" />
          </svg>
          <span>${item.quizTopic}</span>
          <svg class="h-8 w-8 p-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m9 18l6-6l-6-6" />
          </svg>
          <span>Q${Number(item.id.split('-')[0]) + 1}</span>
        </a>
        <div class="flex items-center gap-6">
          <progress max="100" value="${item.percentage}">
              ${item.percentage} %
          </progress>
          <span class="w-16 text-center px-3 py-1 rounded-full bg-muted-light text-sm">
            ${item.percentage}%
          </span>
        </div>
      </label>`;
    questionList!.append(li);
  })
}
