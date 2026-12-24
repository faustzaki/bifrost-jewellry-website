"use client";

import Image, { type StaticImageData } from "next/image";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import bracelet from "@/assets/pieces/tennis-bracelet.jpg";
import buckle from "@/assets/pieces/buckle.jpg";
import glasses from "@/assets/pieces/glasses.jpg";
import grills from "@/assets/pieces/grills.jpg";
import hoops from "@/assets/pieces/hoops.jpg";
import necklace from "@/assets/pieces/cuban-star.jpg";
import phoneCase from "@/assets/pieces/phone-case.jpg";
import { type BriefItem, briefItems, briefQuestion } from "@/lib/brief";
import { type Gem, type Metal, gems, metals } from "@/lib/ring/config";
import { CustomTabs } from "./custom-tabs";
import { Choices, CopySummary, TextField } from "./fields";
import { MetalPicker } from "./ring-controls";

const pictures: Record<BriefItem, StaticImageData> = {
  necklace,
  bracelet,
  earrings: hoops,
  grills,
  glasses,
  buckle,
  "phone-case": phoneCase,
  other: buckle,
};

export function BriefForm() {
  const params = useSearchParams();
  const asked = params.get("item") ?? "";
  const [item, setItem] = useState<BriefItem>(Object.hasOwn(briefItems, asked) ? (asked as BriefItem) : "necklace");
  const [stones, setStones] = useState<Gem[]>(["diamond"]);
  const [metal, setMetal] = useState<Metal>("yellow");
  const [answer, setAnswer] = useState("");
  const [idea, setIdea] = useState("");
  const question = briefQuestion[item];

  const rows: [string, string][] = [
    ["Piece", briefItems[item]],
    ["Stones", stones.map((s) => gems[s].label).join(", ") || "Not sure yet"],
    ["Metal", metals[metal].label],
    [question.label, answer.trim() || "Not sure yet"],
    ["Idea", idea.trim() || "None yet"],
    ["Price", "On request"],
  ];

  return (
    <div className="mx-auto max-w-[100rem] lg:grid lg:grid-cols-12 lg:gap-8 lg:px-12">
      <div className="relative aspect-[5/4] overflow-hidden bg-line lg:sticky lg:top-[calc(var(--bar)+2rem)] lg:transition-[top] lg:duration-500 lg:col-span-7 lg:my-8 lg:aspect-auto lg:h-[calc(100vh-9.5rem)] lg:rounded-sm">
        <Image
          key={item}
          src={pictures[item]}
          alt={`Example: ${briefItems[item].toLowerCase()}`}
          fill
          priority
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="object-cover motion-safe:animate-[settle_700ms_var(--ease-quiet)]"
        />
      </div>
      <div className="px-5 py-10 lg:col-span-4 lg:col-start-9 lg:px-0 lg:py-16">
        <CustomTabs current="other" />
        <h1 className="mt-8 font-display text-5xl leading-none">Custom pieces</h1>
        <p className="mt-5 text-ink-muted">
          If it can hold a stone, it can be set. Tell us what it is and what it should say.
        </p>
        <form className="mt-10 grid gap-9" onSubmit={(e) => e.preventDefault()}>
          <Choices
            legend="What are we making"
            name="item"
            value={item}
            options={briefItems}
            onChange={(v) => {
              setItem(v);
              setAnswer("");
            }}
          />
          <fieldset>
            <legend className="text-sm font-medium">Stones, choose any</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {(Object.keys(gems) as Gem[]).map((id) => (
                <label key={id} className="cursor-pointer">
                  <input
                    type="checkbox"
                    checked={stones.includes(id)}
                    onChange={() => setStones((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))}
                    className="peer sr-only"
                  />
                  <span className="inline-flex min-h-11 items-center rounded-full border border-ink-muted/50 px-5 text-sm transition-colors duration-300 hover:border-accent hover:text-accent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-canvas peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent">
                    {gems[id].label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-sm font-medium">
              Metal: <span className="font-normal text-ink-muted">{metals[metal].label}</span>
            </legend>
            <div className="-ml-2.5 mt-1 flex">
              <MetalPicker value={metal} onChange={setMetal} />
            </div>
          </fieldset>
          <TextField
            id="answer"
            label={question.label}
            help={question.help}
            max={60}
            value={answer}
            onChange={setAnswer}
          />
          <TextField id="idea" label="Your idea (optional)" max={600} long value={idea} onChange={setIdea} />
        </form>
        <CopySummary
          title="Your brief"
          rows={rows}
          text={() => ["Bifrost Jewellery, custom piece", ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n")}
          copyLabel="Copy brief"
          copied="Copied. Paste it into a message when you talk to us."
        />
      </div>
    </div>
  );
}
