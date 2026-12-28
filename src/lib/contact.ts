/** Shared by the contact form and its route, so both apply the same rules. */
export const TOPICS = [
  "a full-time role", "a part-time role", "a contract", "a product to build",
  "cleaning up an app", "security advice", "something else",
] as const;

export const LIMITS = { name: 100, email: 200, text: 3000 };

export type ContactField = "name" | "email" | "text";
export type ContactNote = { topic: string } & Record<ContactField, string>;

export function readNote(form: FormData): ContactNote {
  const get = (k: string) => { const v = form.get(k); return typeof v === "string" ? v.trim() : ""; };
  return { topic: get("topic"), name: get("name"), email: get("email"), text: get("text") };
}

/** What is wrong with a note, in the words the visitor sees. Empty when it is fine to send. */
export function checkNote(n: ContactNote): Partial<Record<ContactField, string>> {
  const wrong: Partial<Record<ContactField, string>> = {};
  if (!n.name) wrong.name = "Add your name.";
  else if (n.name.length > LIMITS.name) wrong.name = "That name is a bit long. Try a shorter one.";
  if (!n.text) wrong.text = "Add a line or two so I know what this is about.";
  else if (n.text.length > LIMITS.text) wrong.text = `That's over ${LIMITS.text.toLocaleString("en")} characters. Trim it a little, or send it by email.`;
  if (n.email.length > LIMITS.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n.email)) wrong.email = "Add an email I can reply to, like sam@example.com.";
  return wrong;
}
