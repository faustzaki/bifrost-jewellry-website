"use client";

import { useSearchParams } from "next/navigation";
import { useDeferredValue, useId, useRef, useState, useSyncExternalStore } from "react";
import { type Brief, type BriefItem, type Color, briefItems, briefQuestion, colors } from "@/lib/brief";
import { customEmail } from "@/lib/custom-email";
import { type Gem, gems, metals } from "@/lib/ring/config";
import { Button } from "./button";
import { Part } from "./cards";
import { Dropdown } from "./dropdown";
import { TextField } from "./fields";
import { MetalPicker } from "./ring-controls";

const names = Object.values(briefItems) as string[];
const ids = Object.keys(briefItems) as BriefItem[];
const never = () => () => {};

export function CustomRequest({ canSend }: { canSend: boolean }) {
  const asked = useSearchParams().get("item") ?? "";
  // A new key starts a fresh form when another piece links here.
  const item = Object.hasOwn(briefItems, asked) ? (asked as BriefItem) : "necklace";
  return <Request key={item} first={item} canSend={canSend} />;
}

function Request({ first, canSend }: { first: BriefItem; canSend: boolean }) {
  const [brief, setBrief] = useState<Brief>({
    item: first,
    stones: ["diamond"],
    metal: "yellow",
    color: "none",
    answer: "",
    idea: "",
    budget: "",
    name: "",
    email: "",
    phone: "",
  });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [state, setState] = useState<"" | "sending" | "sent" | "copied" | "opened">("");
  const [failure, setFailure] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const colorName = useId();
  const origin = useSyncExternalStore(
    never,
    () => location.origin,
    () => "",
  );
  const mail = customEmail(brief, origin);
  const preview = useDeferredValue(mail.html);
  const question = briefQuestion[brief.item];

  function change(part: Partial<Brief>) {
    setBrief((b) => ({ ...b, ...part }));
    setErrors((e) => ({ ...e, ...Object.fromEntries(Object.keys(part).map((k) => [k, undefined])) }));
    setState("");
    setFailure("");
  }
  const field = (id: "name" | "email" | "phone" | "budget" | "answer" | "idea") => ({
    id,
    value: brief[id],
    onChange: (value: string) => change({ [id]: value }),
  });

  function complete() {
    const found: typeof errors = {};
    if (!brief.name.trim()) found.name = "Enter your name";
    if (!/^\S+@\S+\.\S{2,}$/.test(brief.email.trim())) found.email = "Enter an email address like name@example.com";
    setErrors(found);
    const missing = found.name ? "name" : found.email ? "email" : "";
    if (missing) form.current?.querySelector<HTMLElement>(`[data-field=${missing}]`)?.focus();
    return !missing;
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending" || !complete()) return;
    if (!canSend) {
      location.href = `mailto:?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.text.replaceAll("\n", "\r\n"))}`;
      setState("opened");
      return;
    }
    setState("sending");
    try {
      const response = await fetch("/api/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...brief, email: brief.email.trim(), website: trap.current?.value }),
      });
      if (!response.ok) throw new Error(((await response.json()) as { error?: string }).error);
      setState("sent");
    } catch (error) {
      setState("");
      const known = error instanceof Error && !(error instanceof TypeError) && error.message;
      setFailure(known || "We could not reach the shop. Check your connection and try again.");
    }
  }

  async function copy() {
    if (!complete()) return;
    try {
      // Pasted into a mail program this keeps the design; pasted anywhere else it is plain text.
      const blob = (type: string, data: string) => new Blob([data], { type });
      await navigator.clipboard.write([
        new ClipboardItem({ "text/html": blob("text/html", mail.html), "text/plain": blob("text/plain", mail.text) }),
      ]);
      setState("copied");
    } catch {
      setFailure("Copying was blocked by the browser.");
    }
  }

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
      <form ref={form} noValidate onSubmit={send} className="grid grid-cols-1 content-start gap-9">
        <Part title="The piece">
          <div className="grid gap-4 sm:grid-cols-2">
            <Dropdown
              label="What are we making"
              options={names}
              value={briefItems[brief.item]}
              onChange={(v) => change({ item: ids[names.indexOf(v)], answer: "" })}
              placeholder="Choose a piece"
            />
            <TextField {...field("answer")} label={question.label} help={question.help} max={60} className="" />
          </div>
        </Part>

        <Part title="Materials and color">
          <fieldset>
            <legend className="text-sm font-medium">Stones, choose any</legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(Object.keys(gems) as Gem[]).map((id) => (
                <label key={id} className="cursor-pointer">
                  <input
                    type="checkbox"
                    checked={brief.stones.includes(id)}
                    onChange={() =>
                      change({
                        stones: brief.stones.includes(id)
                          ? brief.stones.filter((s) => s !== id)
                          : [...brief.stones, id],
                      })
                    }
                    className="peer sr-only"
                  />
                  <span className="inline-flex min-h-11 items-center rounded-full border border-ink-muted/50 px-5 text-sm transition-colors duration-300 hover:border-accent hover:text-accent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-canvas peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent">
                    {gems[id].label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-2">
            <fieldset>
              <legend className="text-sm font-medium">
                Metal: <span className="font-normal text-ink-muted">{metals[brief.metal].label}</span>
              </legend>
              <div className="-ml-2.5 flex">
                <MetalPicker value={brief.metal} onChange={(metal) => change({ metal })} />
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-sm font-medium">
                Color: <span className="font-normal text-ink-muted">{colors[brief.color].label}</span>
              </legend>
              <div className="-ml-1.5 mt-1 flex flex-wrap">
                {(Object.keys(colors) as Color[]).map((id) => (
                  <label key={id} title={colors[id].label} className="grid size-8.5 cursor-pointer place-items-center">
                    <input
                      type="radio"
                      name={colorName}
                      checked={brief.color === id}
                      onChange={() => change({ color: id })}
                      className="peer sr-only"
                    />
                    <Chip color={id} on={brief.color === id} />
                    <span className="sr-only">{colors[id].label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </Part>

        <Part title="Your idea">
          <TextField {...field("idea")} label="Describe it in your own words (optional)" max={600} long className="" />
          <TextField {...field("budget")} label="Budget (optional)" max={40} className="max-w-60" />
        </Part>

        <Part title="How we reach you">
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField {...field("name")} label="Name" error={errors.name} max={80} autoComplete="name" className="" />
            <TextField
              {...field("email")}
              label="Email"
              error={errors.email}
              type="email"
              inputMode="email"
              max={120}
              autoComplete="email"
              className=""
            />
            <TextField
              {...field("phone")}
              label="Phone (optional)"
              type="tel"
              inputMode="tel"
              max={20}
              autoComplete="tel"
              className=""
            />
          </div>
          <input ref={trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        </Part>

        <div>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <Button type="submit" disabled={state === "sending"}>
              {state === "sending" ? "One moment" : canSend ? "Send request" : "Open in your email app"}
            </Button>
            <button type="button" onClick={copy} className="min-h-11 cursor-pointer text-accent">
              <span className="link">Copy the email</span>
            </button>
          </div>
          <p role="status" className="mt-4 max-w-md text-sm text-ink-muted">
            {state === "sent" && "Sent. We answer to the address you gave."}
            {state === "copied" && "Copied with its design. Paste it into a new email."}
            {state === "opened" &&
              "Your email app opens with the text filled in. Use Copy the email to keep the design."}
            {!state &&
              !failure &&
              !canSend &&
              "Your email app opens with everything filled in. You only add our address."}
          </p>
          <p role="alert" className="mt-2 text-sm text-error empty:hidden">
            {failure}
          </p>
        </div>
      </form>

      <div className="self-start lg:sticky lg:top-[calc(var(--bar)+1.5rem)] lg:transition-[top] lg:duration-500">
        <div className="mount p-2.5">
          <div className="border-b border-line px-4 py-3 text-sm">
            <p className="truncate">
              <span className="text-ink-muted">Subject</span> {mail.subject}
            </p>
          </div>
          <iframe
            title="Preview of your email"
            sandbox=""
            srcDoc={preview}
            data-lenis-prevent
            className="block h-[34rem] w-full bg-line lg:h-[min(40rem,calc(100vh-14rem))]"
          />
        </div>
      </div>
    </div>
  );
}

function Chip({ color, on }: { color: Color; on: boolean }) {
  const { hex } = colors[color];
  const light = !hex || color === "ivory" || color === "sky";
  return (
    <span
      className="relative grid size-5 place-items-center rounded-full border border-ink/20 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent"
      style={{
        background: hex || "linear-gradient(135deg, transparent 47%, #6b6259 47% 53%, transparent 53%)",
      }}
    >
      <span
        className={`absolute -inset-[5px] rounded-full border border-accent transition-[scale,opacity] duration-500 ease-quiet ${on ? "" : "scale-75 opacity-0"}`}
      />
      <span
        className={`star size-2.5 transition-[scale,rotate] duration-500 ease-quiet ${light ? "text-accent" : "text-canvas"} ${on ? "" : "-rotate-90 scale-0"}`}
      />
    </span>
  );
}
