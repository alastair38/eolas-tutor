export const flashcardProgress = () => {
  document.querySelectorAll<HTMLElement>('[data-block="flashcard"]').forEach((el): void => {
    const flashcardId = el.dataset.id;                                  // string | undefined
    const status = flashcardId ? localStorage.getItem(`${flashcardId}-flashcard`) : null;       // string | null
    el.dataset.ease = flashcardId !== undefined && status ? status : 'medium';
  });
};

export const updateFlashcardProgress = () => {
  document.querySelectorAll<HTMLElement>('[data-block="flashcard"] [data-action]').forEach((el): void => {
    el.addEventListener('click', (el) => {
      const flashcardId = (el.target as HTMLElement).dataset.flashcardId;
      (el.target as HTMLElement).classList.toggle('attempted');
      const ease = (el.target as HTMLElement).dataset.action;
      localStorage.setItem(`${flashcardId}-flashcard`!, ease!);
      (document.querySelector(`[data-id="${flashcardId}"]`) as HTMLElement).dataset.ease = ease;
    })
  });
};
