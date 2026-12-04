import { after } from 'next/server';

/**
 * A server only runs while it answers a request. Work a request starts and nobody waits for (a refresh behind the
 * answer) stops with the answer; when the server wakes for the next request, the work dies on a timeout that ran out
 * meanwhile. Seen live on December 4, 2026: "kept the last good result (… timeout)" seven times in a day, for the
 * patch state, the ladder and the game data. This asks the host to keep the server running until the work ends.
 * Outside a request (a script, the local timer) there is nobody to ask, and nothing stops the work either.
 */
export function keepAlive(work: Promise<unknown>): void {
  try {
    after(work.then(done, done));
  } catch {
    /* no request around this call */
  }
}
const done = () => undefined;
