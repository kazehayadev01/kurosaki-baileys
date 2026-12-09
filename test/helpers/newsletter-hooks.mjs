// Hook ESM untuk test channel: mengganti ./groups.js (socket penuh) dengan socket palsu
// yang merekam semua query ke global.__nlQueries.
export async function resolve(specifier, context, nextResolve) {
  if (specifier.endsWith("/groups.js") && context.parentURL?.endsWith("Socket/newsletter.js")) {
    return { url: "nl-test:groups", shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
export async function load(url, context, nextLoad) {
  if (url === "nl-test:groups") {
    return {
      format: "module",
      shortCircuit: true,
      source: `
        export const makeGroupsSocket = () => {
          let n = 0;
          return {
            generateMessageTag: () => 'tag' + (++n),
            query: async (node) => {
              globalThis.__nlQueries.push(node);
              const reply = globalThis.__nlReply;
              return typeof reply === 'function' ? reply(node) : reply;
            },
          };
        };`,
    };
  }
  return nextLoad(url, context);
}
