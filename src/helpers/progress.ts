export const pagesProgress = (): void => {
  document.querySelectorAll<HTMLElement>('li [data-pageid]').forEach((el): void => {
    const pageId = el.dataset.pageid;                                  // string | undefined
    const status = pageId ? localStorage.getItem(pageId) : null;       // string | null
    el.dataset.pageStatus = pageId !== undefined && status === 'true' ? 'true' : 'false';
  });
};

export const setPageProgress = () => {
  const completed = document.querySelector('[data-completed]') as HTMLElement;
  const topicLength = completed && Number(completed.getAttribute('data-topic-pages'));
  const pageId = completed && completed.dataset.pageid;
  const topicId = pageId && pageId.substring(0, pageId.lastIndexOf('/'));

  const topicProgress = topicId && localStorage.getItem(topicId);
  topicId && !topicProgress && localStorage.setItem(topicId, String(0));
  const currentStatus = pageId && localStorage.getItem(pageId);
  !currentStatus || currentStatus === "false" ? completed?.setAttribute('data-completed', "false") : completed?.setAttribute('data-completed', "true")

  completed?.addEventListener('click', () => {
  const isCompleted = completed && completed.dataset.completed;
  const topicPage = document.querySelector(`li [data-pageid="${pageId}"]`);
  const topicProgress = Number(localStorage.getItem(topicId!));
  if(isCompleted === "false") {
    completed.setAttribute('data-completed', "true");

    localStorage.setItem(topicId!, ((Number(topicProgress) + (100/topicLength!))).toString());
    localStorage.setItem(pageId!, "true");
    topicPage && topicPage.setAttribute('data-page-status', "true");
  } else {
    completed.setAttribute('data-completed', "false");
    localStorage.setItem(topicId!, (Number(topicProgress) - (100/topicLength!)).toString());
    localStorage.setItem(pageId!, "false");
    topicPage && topicPage.setAttribute('data-page-status', "false");
  }
  })
}

export const createProgressList = async () => {
  // get all localStorage items for domain and filter to only show topic progress

  const allItems: { [key: string]: any } = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if(key && key.split('/').length === 2 && key.includes('/')) {
      allItems[key] = localStorage.getItem(key);
    }
  }

  // Create array from filtered localStorage items and add li element to progress ul
  const items = Object.entries(allItems);
  const progressList = document.querySelector('#topic-progress');
  items.map(item => {
    const li = document.createElement('li');
    li.innerHTML =
      `<label class="grid border-b border-b-muted py-2 grid-cols-2 gap-6 items-center capitalize">
        <a href="/${item[0]}" class="flex font-bold items-center hover:opacity-50 focus-visible:opacity-50 duration-200 transition-opacity w-fit">
          <span>${item[0].split('/')[0].replace("-", " ")}</span>
          <svg class="h-8 w-8 p-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m9 18l6-6l-6-6" />
          </svg>
          <span>${item[0].split('/')[1].replace("-", " ")}</span>
        </a>
        <div class="flex items-center gap-6">
          <span class="w-16 text-center px-3 py-1 rounded-full bg-muted-light text-sm">${item[1]}%</span>
          <progress max="100" value="${item[1]}">
              ${item[1]} %
          </progress>
        </div>
      </label>`;
    progressList!.append(li);
  })
}
