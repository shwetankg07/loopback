// Untrusted code (JavaScript, TypeScript, Python through Pyodide's `js` module) runs in a worker on the site's own
// origin. Before it runs, remove every API that reaches storage shared with the page, above all the offline cache:
// a program could otherwise rewrite the site's own code in it and run on every later visit. Also remove the ways to
// start a new worker, which would come with all of these again. A realm cannot get a deleted Web API back.
const GLOBALS = [
  'caches', 'indexedDB', 'Worker', 'SharedWorker', 'BroadcastChannel',
  'webkitRequestFileSystem', 'webkitRequestFileSystemSync', 'webkitResolveLocalFileSystemURL', 'webkitResolveLocalFileSystemSyncURL',
]
const NAVIGATOR = ['storage', 'storageBuckets', 'locks', 'serviceWorker']

function remove(target: object, name: string) {
  // Web APIs live on the object itself or on a prototype, depending on the browser: delete it everywhere.
  for (let o: object | null = target; o; o = Object.getPrototypeOf(o)) delete (o as Record<string, unknown>)[name]
  if (name in target) throw new Error(`Runner lockdown failed: could not remove ${name}`) // fail closed
}

export function lockdown() {
  for (const name of GLOBALS) remove(globalThis, name)
  for (const name of NAVIGATOR) remove(navigator, name)
}
