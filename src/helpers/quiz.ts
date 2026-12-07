import { db, type Quiz, type QuestionStatus } from '@helpers/db';

export const getQuizzes = async () => {
  const allQuizzes = await db.quizzes.orderBy("id").toArray();
  return allQuizzes;
}

export const getQuiz = async (id: string) => {
  const quiz = await db.quizzes.where('id').equals(id).toArray();
  return quiz as Quiz[];
}

export const getAllQuestionStatuses = async () => {
  const questionStatuses = await db.questions.toArray();
  return questionStatuses as QuestionStatus[];
}

export const getQuestionStatuses = async (quizId: string) => {
  const questionStatuses = await db.questions.where('quizId').equals(quizId).toArray();
  return questionStatuses as QuestionStatus[];
}

export const getQuestionStatus = async (id: string) => {
  const questionStatuses = await db.questions.where('id').equals(id).toArray();
  return questionStatuses as QuestionStatus[];
}

// export const updateQuiz = async (id: Quiz['id'], totalMarks: Quiz['totalMarks'], currentScore: Quiz['currentScore']) => {
//   const quizExists = await getQuiz(id);
//   quizExists.length > 0
//     ? await db.quizzes.update(id, { totalMarks: totalMarks, currentScore: currentScore })
//     : await db.quizzes.add({ id: id, totalMarks: totalMarks, currentScore: currentScore })
// }
//
export const updateScore = async (currentScore: number, totalMarks: number) => {
  const score = document.getElementById('score');
  const percentageScore = document.getElementById('percentage');
  const percentage = generatePercentage(currentScore, totalMarks)
  score!.textContent = currentScore.toString();
  percentageScore!.textContent = `${percentage.toString()}%`;
}

export const setQuizProgress = async (id: Quiz['id'], totalMarks: Quiz['totalMarks']) => {
  const quiz = await getQuiz(id!);
  updateScore(quiz.length > 0 ? quiz[0].currentScore : 0, quiz.length > 0 ? quiz[0].totalMarks : 0);
  const questions = await getQuestionStatuses(id!);
  const questionList: NodeListOf<HTMLLIElement> = document.querySelectorAll('[data-question]');
  quiz.length > 0
    ? await db.quizzes.update(quiz[0].id, { totalMarks: quiz[0].totalMarks, currentScore: quiz[0].currentScore })
    : id && totalMarks && await db.quizzes.add({ id: id, totalMarks: Number(totalMarks), currentScore: 0 })

  questions!.forEach((q): void => {
    const id = q.id;
    questionList.forEach((li): void => {
      if (li.getAttribute('data-question') === id && q.correct === true) {
        li.setAttribute('data-correct', "true");
        li.setAttribute('data-completed', "true");
      }
      if (li.getAttribute('data-question') === id && q.correct === false) {
        li.setAttribute('data-correct', "false");
        li.setAttribute('data-completed', "true");
      }
    })
  });
}

export const updateQuizProgress = async (id: string, totalMarks: number, questionMarks: number, correct: boolean) => {
  const quiz = await getQuiz(id);
  const updatedScore = correct ? quiz[0].currentScore + Number(questionMarks) : quiz[0].currentScore ? quiz[0].currentScore : 0;
  updateScore(updatedScore, totalMarks);
  quiz.length > 0
  ? await db.quizzes.update(id, { totalMarks: totalMarks, currentScore: updatedScore })
  : await db.quizzes.add({ id: id, totalMarks: totalMarks, currentScore: 0 })
}


export const updateQuestionStatus = async (id: QuestionStatus['id'], completed: QuestionStatus['completed'], correct: QuestionStatus['correct'], quizId: QuestionStatus['quizId'], quizTitle: string, quizTopic: string) => {
  const questionMeta = document.querySelector(`[data-question="${id}"]`) as HTMLLIElement;
  questionMeta.dataset.completed = "true";
  questionMeta.dataset.correct = correct!.toString();
  const questionStatusExists = await getQuestionStatus(id);
  console.log(questionStatusExists, id);

  const correctTotal = correct === true ? questionStatusExists[0] ? questionStatusExists[0].correctTotal + 1 : 1 : questionStatusExists[0] ? questionStatusExists[0].correctTotal : 0;
  const incorrectTotal = correct === false ? questionStatusExists[0] ? questionStatusExists[0].incorrectTotal + 1 : 1 : questionStatusExists[0] ? questionStatusExists[0].incorrectTotal : 0;
  const percentage = generatePercentage(correctTotal, (correctTotal + incorrectTotal));
  const initialPercentage = generatePercentage(correct === true ? 1 : 0, 1);
  questionStatusExists.length > 0
    ? db.questions.update(id, { completed: completed, correct: correct, quizId: quizId, correctTotal: correctTotal, incorrectTotal: incorrectTotal, percentage: percentage  })
    : await db.questions.add({ id: id, completed: completed, correct: correct, quizId: quizId, correctTotal: correct === true ? 1 : 0, incorrectTotal: correct === false ? 1 : 0, quizTitle: quizTitle, quizTopic: quizTopic, percentage: initialPercentage });
}

export const resetQuizUi = async () => {
  const quizId = document.querySelector('[data-quiz]') as HTMLOListElement;
  const saveBtn = document.getElementById('save-score') as HTMLButtonElement;
  const quiz = await getQuiz(quizId.dataset.quiz!);
  quiz.length > 0 && await db.quizzes.update(quiz[0].id, { currentScore: 0 });
  updateScore(0, quiz[0].totalMarks);
  const actionBtns: NodeListOf<HTMLButtonElement> = document.querySelectorAll('[data-action]');
  const questionList: NodeListOf<HTMLLIElement> = document.querySelectorAll('[data-question]');
  actionBtns.forEach(btn => btn.disabled = false);
  saveBtn.disabled = false;
  questionList.forEach((li): void => {
    li.setAttribute('data-correct', 'null');
    li.setAttribute('data-completed', 'false');
  });
}

export const resetQuestionStatuses = async () => {
  const questionStatuses = await getAllQuestionStatuses();

  questionStatuses.map(async question => {
    await db.questions.update(question.id, { completed: false, correct: null })
  });

  resetQuizUi();
};

export const saveQuizScore = async ( saveBtn: HTMLButtonElement) => {
  const quizId = saveBtn.getAttribute('data-quizId');
  const quizTitle = saveBtn.getAttribute('data-quiztitle');
  const quizTopic = saveBtn.getAttribute('data-quiztopic');
  const quiz = quizId && await getQuiz(quizId);
  const score = quiz ? quiz[0].currentScore : null;
  const quizTotal = quiz ? quiz[0].totalMarks : null;
  const date = new Date().toISOString();
  const percentage = generatePercentage(score!, quizTotal!)
  const uuid = crypto.randomUUID();
  saveBtn.disabled = true;
  quiz && quiz.length > 0
    && await db.quizHistory.add({id: uuid, score: quiz[0].currentScore, percentage: Number(percentage), date: date, quizId: quizId, quizTitle: quizTitle || '', quizTopic: quizTopic || '' });
}


export const generatePercentage = (score: number, total: number) => {
  // const percentage = ((Number(score) / Number(total) * 100) % 1 !== 0) ? ((Number(score) / Number(total)) * 100).toFixed(2) : ((Number(score) / Number(total)) * 100);
  const percentage = ((score / total) * 100) % 1 !== 0 ? ((score / total) * 100).toFixed(2) : ((score / total) * 100);
  return Number(percentage);

}
