const views = ['canvas', 'worker'];

const appName = 'html5-api';
const storageKey = 'html5-api-history-max';

function getView() {
  const view = location.hash.slice(1);
  return views.includes(view) ? view : 'canvas';
}

function readLastIndex() {
  try {
    return Number(sessionStorage.getItem(storageKey)) || 0;
  } catch {
    return 0;
  }
}

function saveLastIndex(index) {
  try {
    sessionStorage.setItem(storageKey, index);
  } catch {}
}

export function initializeHistory(document, showView) {
  const validEntry = history.state?.app === appName;
  let index = validEntry ? history.state.index : 0;
  let lastIndex = validEntry ? Math.max(index, readLastIndex()) : 0;
  const back = document.querySelector('#back');
  const forward = document.querySelector('#forward');
  const links = document.querySelectorAll('nav [data-view]');

  function render(view) {
    for (const name of views) {
      document.getElementById(name).hidden = name !== view;
    }
    for (const link of links) {
      if (link.dataset.view === view) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    }
    back.disabled = index === 0;
    forward.disabled = index >= lastIndex;
    showView(view);
  }

  const initialView = getView();
  history.replaceState({ app: appName, index }, '', '#' + initialView);
  saveLastIndex(lastIndex);
  render(initialView);

  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const view = link.dataset.view;
      if (getView() === view) return;
      index += 1;
      lastIndex = index;
      history.pushState({ app: appName, index }, '', '#' + view);
      saveLastIndex(lastIndex);
      render(view);
    });
  }

  window.addEventListener('popstate', event => {
    index = event.state?.app === appName ? event.state.index : 0;
    const view = getView();
    if (location.hash !== '#' + view) {
      history.replaceState({ app: appName, index }, '', '#' + view);
    }
    render(view);
  });
  back.addEventListener('click', () => history.back());
  forward.addEventListener('click', () => history.forward());
}
