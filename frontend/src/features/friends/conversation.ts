import type { Conversation, Message } from '../../api/messages'

const time = (message: Message) => Date.parse(message.created_at)

/** The latest page, with the messages that were already here and are not in it. */
export function withLatest(known: Conversation | undefined, latest: Conversation): Conversation {
  if (!known) return latest
  const ids = new Set(latest.messages.map((m) => m.id))
  let kept = known.messages.filter((m) => !ids.has(m.id))
  if (latest.more && kept.length === known.messages.length) {
    // More came than fits in a page, so what is in between is missing. Only what was just sent stays.
    const last = latest.messages.at(-1)
    kept = kept.filter((m) => !last || time(m) > time(last))
  }
  const messages = [...kept, ...latest.messages].sort((a, b) => time(a) - time(b))
  // Whether there are older ones is told by whoever goes further back.
  return { messages, more: messages[0]?.id === latest.messages[0]?.id ? latest.more : known.more }
}

/** Puts the page right before the message `before`, which was the first one when it was asked for. */
export function withOlder(known: Conversation, before: string, older: Conversation): Conversation {
  if (known.messages[0]?.id !== before) return known
  return { messages: [...older.messages, ...known.messages], more: older.more }
}

/** Puts a message that was just sent at the end. */
export function withSent(known: Conversation | undefined, sent: Message): Conversation {
  if (known?.messages.some((m) => m.id === sent.id)) return known
  return { messages: [...(known?.messages ?? []), sent], more: known?.more ?? false }
}
