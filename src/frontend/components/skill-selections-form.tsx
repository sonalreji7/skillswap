"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { ApiResponse, Skill, SkillSelections } from "@/shared/contracts";
import { skillCategories, type CustomSkillResult } from "@/shared/skills";
import { categoryVisual } from "@/frontend/components/skill-card-meta";

export function SkillSelectionsForm({
  skills,
  initial,
}: {
  skills: Skill[];
  initial: SkillSelections;
}) {
  const router = useRouter();
  const [catalogue, setCatalogue] = useState(skills);
  const [selected, setSelected] = useState(initial);
  const [operation, setOperation] = useState<"save" | "create" | null>(null);
  const [message, setMessage] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [customErrors, setCustomErrors] = useState<Record<string, string[]>>({});
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const busy = operation !== null;
  const visible = catalogue.filter(
    (skill) =>
      (!category || skill.category === category) &&
      skill.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())
  );
  const categories = [...new Set(catalogue.map((skill) => skill.category))].sort();

  function toggle(key: keyof SkillSelections, id: string) {
    setMessage("");
    setDirty(true);
    setSelected((previous) => ({
      ...previous,
      [key]: previous[key].includes(id)
        ? previous[key].filter((value) => value !== id)
        : [...previous[key], id],
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOperation("save");
    setMessage("");
    try {
      const response = await fetch("/api/v1/me/skills", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selected),
      });
      const result: ApiResponse<SkillSelections> = await response.json();
      if ("error" in result) setMessage(result.error.message);
      else {
        setSelected(result.data);
        setDirty(false);
        setCustomMessage("");
        setMessage("Your skills are saved. Discovery now uses your wanted skills.");
        router.refresh();
      }
    } catch {
      setMessage("Could not save. Your choices are still here; please try again.");
    } finally {
      setOperation(null);
    }
  }

  async function addCustom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const direction = fields.get("direction");
    const keys: (keyof SkillSelections)[] =
      direction === "both"
        ? ["offeredSkillIds", "wantedSkillIds"]
        : [direction === "teach" ? "offeredSkillIds" : "wantedSkillIds"];
    if (keys.some((key) => selected[key].length >= 20)) {
      setCustomMessage("You have selected 20 skills in that list. Remove one before adding another.");
      return;
    }
    setOperation("create");
    setCustomMessage("");
    setCustomErrors({});
    try {
      const response = await fetch("/api/v1/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fields.get("name"), category: fields.get("category") }),
      });
      const result: ApiResponse<CustomSkillResult> = await response.json();
      if ("error" in result) {
        setCustomMessage(result.error.message);
        setCustomErrors(result.error.fieldErrors ?? {});
        return;
      }
      const { skill, created } = result.data;
      setCatalogue((previous) =>
        previous.some((value) => value.id === skill.id)
          ? previous
          : [...previous, skill].sort((a, b) => a.name.localeCompare(b.name))
      );
      setSelected((previous) => {
        const next = { ...previous };
        for (const key of keys)
          if (!next[key].includes(skill.id)) next[key] = [...next[key], skill.id];
        return next;
      });
      setSearch("");
      setCategory("");
      setDirty(true);
      setMessage("");
      form.reset();
      setCustomMessage(
        `${created ? "Added" : "Found existing skill:"} ${skill.name}. Save your skills to update your profile.`
      );
    } catch {
      setCustomMessage(
        "Could not add the skill. Your entries are still here; retrying the same name will not create a duplicate."
      );
    } finally {
      setOperation(null);
    }
  }

  return (
    <section
      id="skills"
      className="mt-10 border-t-2 border-line pt-8"
      aria-labelledby="skills-title"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-accent">
            Your skill deck
          </p>
          <h2 id="skills-title" className="mt-1 text-2xl font-bold sm:text-3xl">
            Your skills
          </h2>
        </div>
        <span className="rounded-full border-2 border-line bg-tint px-3 py-1 font-mono text-xs font-bold text-accent-deep">
          {catalogue.length} cards
        </span>
      </div>
      <p className="mt-2 font-semibold leading-7 text-muted">
        Choose up to 20 skills you can teach and 20 you want to learn, or add a custom card.
      </p>

      {/* Collapsible custom skill studio card */}
      <details className="ui-card mt-5 !p-4 sm:!p-5">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 font-extrabold text-accent-strong">
          <span>Can’t find your skill? Add a custom skill</span>
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-control bg-tint text-sm font-bold"
          >
            +
          </span>
        </summary>
        <p className="mt-3 text-sm font-semibold leading-6 text-muted">
          Give it a clear name so others can find it. Matching names reuse the same card in the shared catalogue.
        </p>
        <form onSubmit={addCustom} aria-busy={operation === "create"} className="mt-4 space-y-4">
          <div>
            <label htmlFor="custom-skill-name" className="text-sm font-extrabold uppercase tracking-wide text-muted">
              Custom skill name
            </label>
            <input
              id="custom-skill-name"
              name="name"
              className="field"
              placeholder="e.g. Baking, Figma or Malayalam"
              minLength={2}
              maxLength={60}
              required
              disabled={busy}
              aria-invalid={Boolean(customErrors.name)}
              aria-describedby="custom-name-error"
            />
            {customErrors.name && (
              <p id="custom-name-error" className="field-error">
                {customErrors.name.join(" ")}
              </p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="custom-category" className="text-sm font-extrabold uppercase tracking-wide text-muted">
                Skill category
              </label>
              <select
                id="custom-category"
                name="category"
                className="field"
                defaultValue="Other"
                disabled={busy}
              >
                {skillCategories.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="custom-direction" className="text-sm font-extrabold uppercase tracking-wide text-muted">
                Add to my list
              </label>
              <select
                id="custom-direction"
                name="direction"
                className="field"
                defaultValue="learn"
                disabled={busy}
              >
                <option value="learn">I want to learn</option>
                <option value="teach">I can teach</option>
                <option value="both">Both lists</option>
              </select>
            </div>
          </div>
          <button className="secondary-button w-full sm:w-auto" disabled={busy}>
            {operation === "create" ? "Adding skill…" : "Add custom skill"}
          </button>
          {customMessage && (
            <p role="status" className="rounded-2xl border-2 border-line bg-soft p-3.5 text-sm font-semibold leading-6">
              {customMessage}
            </p>
          )}
        </form>
      </details>

      {/* Search & Category Card Filter Bar */}
      <form onSubmit={submit} aria-busy={operation === "save"} className="mt-6">
        <div className="ui-card !p-4 sm:!p-5">
          <div className="grid gap-3 sm:grid-cols-[1fr_13rem]">
            <div>
              <label htmlFor="skill-search" className="text-sm font-extrabold uppercase tracking-wide text-muted">
                Search skills
              </label>
              <input
                id="skill-search"
                type="search"
                className="field"
                placeholder="Search Python, Guitar, Figma…"
                value={search}
                maxLength={120}
                onChange={(event) => setSearch(event.target.value)}
                disabled={busy}
              />
            </div>
            <div>
              <label htmlFor="skill-category" className="text-sm font-extrabold uppercase tracking-wide text-muted">
                Filter category
              </label>
              <select
                id="skill-category"
                className="field"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                disabled={busy}
              >
                <option value="">All categories</option>
                {categories.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </div>
          </div>

          {categories.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2" aria-label="Quick category filters">
              <button
                type="button"
                disabled={busy}
                aria-pressed={category === ""}
                onClick={() => setCategory("")}
                className={`min-h-9 rounded-full border-2 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide ${
                  category === ""
                    ? "border-accent bg-selected text-accent-deep"
                    : "border-line bg-surface text-muted hover:bg-soft"
                }`}
              >
                All ({catalogue.length})
              </button>
              {categories.map((value) => {
                const vis = categoryVisual(value);
                const active = category === value;
                return (
                  <button
                    key={value}
                    type="button"
                    disabled={busy}
                    aria-pressed={active}
                    onClick={() => setCategory(active ? "" : value)}
                    className="min-h-9 rounded-full border-2 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide"
                    style={
                      active
                        ? { background: vis.bg, color: vis.ink, borderColor: vis.border }
                        : { background: "var(--surface)", color: "var(--muted)", borderColor: "var(--line)" }
                    }
                  >
                    <span className="mr-1.5" aria-hidden="true">{vis.glyph}</span>
                    {value}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {catalogue.length === 0 && (
          <p className="mt-4 font-semibold text-muted">Add a custom skill to get started.</p>
        )}
        {catalogue.length > 0 && visible.length === 0 && (
          <p className="mt-4 rounded-2xl border-2 border-line bg-soft p-4 text-sm font-semibold text-muted">
            No skill cards match your search. Try clearing the filter or add a custom skill above.
          </p>
        )}

        {(
          [
            ["offeredSkillIds", "I can teach"],
            ["wantedSkillIds", "I want to learn"],
          ] as const
        ).map(([key, label]) => (
          <fieldset key={key} disabled={busy} className="mt-8 min-w-0">
            <legend className="flex w-full items-center justify-between gap-2 text-lg font-extrabold">
              <span>{label}</span>
              <span className="rounded-full border-2 border-line bg-surface px-3 py-0.5 font-mono text-xs font-bold text-subtle">
                {selected[key].length}/20
              </span>
            </legend>

            {selected[key].length > 0 && (
              <ul
                aria-label={`Selected skills: ${label}`}
                className="mt-3 flex flex-wrap gap-2"
              >
                {selected[key].map((id) => {
                  const item = catalogue.find((skill) => skill.id === id);
                  const vis = categoryVisual(item?.category ?? "Other");
                  return (
                    <li key={id} className="min-w-0 max-w-full">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => toggle(key, id)}
                        aria-label={`Remove ${item?.name ?? "unavailable skill"} from ${label}`}
                        className="flex min-h-10 max-w-full items-center gap-2 rounded-full border-2 px-3 py-1.5 text-left text-sm font-extrabold"
                        style={{
                          background: vis.bg,
                          color: vis.ink,
                          borderColor: vis.border,
                        }}
                      >
                        <span className="min-w-0 break-words">
                          {item?.name ?? "Unavailable skill"}
                        </span>
                        <span aria-hidden="true" className="font-mono">
                          ×
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-4 grid max-h-96 gap-3 overflow-y-auto overscroll-contain rounded-2xl p-1 sm:grid-cols-2">
              {visible.map((skill) => {
                const isChecked = selected[key].includes(skill.id);
                const vis = categoryVisual(skill.category);
                return (
                  <label
                    key={skill.id}
                    className={`skill-card ${isChecked ? "skill-card-selected" : ""}`}
                  >
                    <input
                      type="checkbox"
                      className="h-5 w-5 shrink-0 accent-emerald-700"
                      checked={isChecked}
                      disabled={!isChecked && selected[key].length >= 20}
                      onChange={() => toggle(key, skill.id)}
                    />
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 font-mono text-xs font-bold"
                      style={{
                        background: vis.bg,
                        color: vis.ink,
                        borderColor: vis.border,
                      }}
                    >
                      {vis.glyph}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-sm font-extrabold leading-tight sm:text-base">
                        {skill.name}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-subtle">
                        {skill.category}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <button
            className="primary-button w-full sm:w-auto"
            disabled={busy || catalogue.length === 0}
          >
            {operation === "save" ? "Saving skills…" : "Save skills"}
          </button>
          <Link href="/discover" className="secondary-button min-h-12 font-extrabold text-accent-strong">
            Discover members
          </Link>
        </div>
        {dirty && (
          <p className="mt-3 text-sm font-bold text-warning-ink">
            You have unsaved skill choices.
          </p>
        )}
        {message && (
          <p role="status" className="mt-4 rounded-2xl border-2 border-line bg-soft p-4 font-semibold">
            {message}
          </p>
        )}
      </form>
    </section>
  );
}
