import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { parseHTML } from 'linkedom';

const script = await readFile(new URL('./notes-ui.js', import.meta.url), 'utf8');

function fixture({ hash = '', storageBlocked = false, copyResult = true, copyThrows = false } = {}) {
  const { window, document } = parseHTML(`<html lang="zh-CN"><body>
    <button data-sidebar-open></button>
    <aside id="notes-sidebar"><button data-sidebar-close></button><button data-tree-toggle></button>
      <details class="explorer-branch" data-folder-path="parent" open><summary>Parent</summary>
        <details class="explorer-branch" data-folder-path="parent/child" open><summary>Child</summary></details>
      </details>
      <nav class="sidebar-toc"><a class="toc-link" href="#sec-1">First</a><a class="toc-link" href="#sec-2">Second</a></nav>
    </aside><div class="sidebar-backdrop" hidden data-sidebar-close></div>
    <h2 id="sec-1">First</h2><h2 id="sec-2">Second</h2>
    <div class="code-block"><button class="code-copy">复制</button><pre><code>hello</code></pre></div>
  </body></html>`);
  const listeners = new Map();
  const stored = new Map();
  const tasks = [];
  const errors = [];
  const media = { matches: false, addEventListener: (type, callback) => listeners.set(`media:${type}`, callback) };
  const browser = {
    matchMedia: () => media,
    innerHeight: 600,
    scrollY: 0,
    addEventListener: (type, callback) => listeners.set(type, callback),
  };
  for (const [index, heading] of [...document.querySelectorAll('h2')].entries()) heading.getBoundingClientRect = () => ({ top: index * 500 });
  const sidebar = document.getElementById('notes-sidebar');
  sidebar.getBoundingClientRect = () => ({ top: 0, bottom: 300 });
  for (const link of document.querySelectorAll('.toc-link')) {
    link.getBoundingClientRect = () => ({ top: 500, bottom: 520 });
    link.scrollIntoView = () => {};
  }
  for (const branch of document.querySelectorAll('details')) {
    Object.defineProperty(branch, 'open', {
      get() { return this.hasAttribute('open'); },
      set(value) { this.toggleAttribute('open', value); },
    });
  }
  document.createElement = new Proxy(document.createElement.bind(document), {
    apply(target, receiver, args) {
      const element = Reflect.apply(target, receiver, args);
      if (args[0] === 'textarea') element.select = () => {};
      return element;
    },
  });
  document.execCommand = () => {
    if (copyThrows) throw new Error('Copy blocked');
    return copyResult;
  };
  const context = {
    document, window: browser, location: { hash },
    navigator: { clipboard: { writeText: async () => { throw new Error('Clipboard blocked'); } } },
    sessionStorage: {
      getItem(key) { if (storageBlocked) throw new Error('Storage blocked'); return stored.get(key) ?? null; },
      setItem(key, value) { if (storageBlocked) throw new Error('Storage blocked'); stored.set(key, value); },
      removeItem(key) { if (storageBlocked) throw new Error('Storage blocked'); stored.delete(key); },
    },
    setTimeout: callback => tasks.push(callback), clearTimeout() {},
    requestAnimationFrame: callback => callback(),
  };
  const buttons = [...document.querySelectorAll('button')];
  const handlers = new Map();
  for (const button of buttons) {
    const original = button.addEventListener.bind(button);
    button.addEventListener = (type, callback) => {
      if (type === 'click') handlers.set(button, callback);
      original(type, callback);
    };
  }
  return { document, browser, media, listeners, stored, tasks, errors, context, handlers, window };
}

test('malformed URL hashes do not interrupt notes initialization or later hash changes', () => {
  for (const hash of ['#%E0%A4%A', '#%', '#no-analytics']) {
    const state = fixture({ hash });
    assert.doesNotThrow(() => runInNewContext(script, state.context));
    assert.equal(state.document.querySelectorAll('.toc-link.is-active').length, 1);
    state.context.location.hash = '#%';
    assert.doesNotThrow(() => state.listeners.get('hashchange')());
    state.context.location.hash = '#sec-2';
    state.listeners.get('hashchange')();
    assert.equal(state.document.querySelector('.toc-link.is-active').getAttribute('href'), '#sec-2');
  }
});

test('blocked storage does not stop sidebar controls and disclosure state', async () => {
  const state = fixture({ storageBlocked: true });
  runInNewContext(script, state.context);
  await state.handlers.get(state.document.querySelector('[data-sidebar-close]'))();
  assert.equal(state.document.body.classList.contains('sidebar-collapsed'), true);
  await state.handlers.get(state.document.querySelector('[data-sidebar-open]'))();
  assert.equal(state.document.body.classList.contains('sidebar-collapsed'), false);
  const parent = state.document.querySelector('[data-folder-path="parent"]');
  parent.open = false;
  parent.dispatchEvent(new state.window.Event('toggle'));
  assert.equal(state.document.querySelector('[data-tree-toggle]').textContent, '全部展开');
  await state.handlers.get(state.document.querySelector('[data-tree-toggle]'))();
  assert.ok([...state.document.querySelectorAll('.explorer-branch')].every(branch => branch.open));
});

test('clipboard fallback reports failure honestly and always removes temporary textareas', async () => {
  for (const options of [{ copyResult: false }, { copyThrows: true }, { copyResult: true }]) {
    const state = fixture(options);
    runInNewContext(script, state.context);
    const button = state.document.querySelector('.code-copy');
    await assert.doesNotReject(state.handlers.get(button)());
    assert.equal(state.document.querySelectorAll('textarea').length, 0);
    assert.equal(button.textContent, options.copyResult === true ? '已复制' : '复制失败');
  }
});
