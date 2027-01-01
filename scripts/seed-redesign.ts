/**
 * One-off: fills the new redesign fields from the approved concept. Deleted in phase 3c.
 *
 * Run from the repo root:
 *   npx tsx scripts/seed-redesign.ts [--write] [--local-files] [--confirm-host=<host>]
 */
import "dotenv/config";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

const IMAGES = path.resolve("../portfolio-redesign-concept/img");

// Hand-parsed: `new URL` rejects multi-host URIs and its error can echo the credentials.
function parseDatabase(uri: string) {
  const match = /^mongodb(?:\+srv)?:\/\/(?:[^/?#]*@)?([^/?#@]+)(?:\/([^?#@]*))?(?:\?[^@]*)?$/.exec(uri);
  const hosts = match?.[1].split(",") ?? [];
  if (!match || !hosts.every((h) => /^([\w.-]+|\[[\da-f:]+\])(:\d+)?$/i.test(h))) return null;
  const names = hosts.map((h) => h.replace(/:\d+$/, "").toLowerCase());
  return {
    host: names.join(","),
    name: match[2] || "test",
    local: !uri.startsWith("mongodb+srv") && names.every((h) => h === "localhost" || h === "127.0.0.1"),
  };
}

assert.equal(parseDatabase("mongodb://localhost:27017/a")?.local, true);
assert.equal(parseDatabase("mongodb://u:p@127.0.0.1/a?x=1")?.local, true);
assert.equal(parseDatabase("mongodb+srv://u:p@c.example.net/a")?.local, false);
assert.equal(parseDatabase("mongodb://localhost,db.example.net/a")?.local, false);
assert.equal(parseDatabase("mongodb://localhost@db.example.net/a")?.local, false);
assert.equal(parseDatabase("mongodb://u:12/x@db.example.net/a"), null);

const projects = [
  {
    title: "Ummah Unite",
    category: "Events",
    tileColor: "#c99a6e",
    image: "ummah.jpg",
    featured: true,
    blurb: "Custom registration questions, validated Stripe checkout and waitlist reallocation.",
  },
  {
    title: "Fatoora",
    category: "Invoicing",
    tileColor: "#e3c7a6",
    figure: "75%",
    figureLabel: "lower API latency",
    blurb: "Multi-tenant invoicing with ZATCA Phase 1 invoices, QR codes and PDFs.",
  },
  {
    title: "Private Exam",
    category: "Education",
    tileColor: "#5e3a22",
    image: "private.jpg",
    blurb: "Exam registration with a multi-step application form and an admin panel.",
  },
  {
    title: "Flarie Studio",
    category: "Games",
    tileColor: "#c4956a",
    figure: "1000s",
    figureLabel: "of brands use it in production",
    blurb: "Challenge, Entries, Highscore and multi-language modules.",
  },
  {
    title: "PurpleBot",
    category: "Agency",
    tileColor: "#d2ae88",
    image: "purple.jpg",
    blurb: "Agency website, with an admin panel to manage its content.",
  },
  {
    title: "Frete",
    category: "Freight",
    tileColor: "#c99a6e",
    image: "frete.jpg",
    blurb: "Drivers browse freight requests and buy credits with Stripe.",
  },
  {
    title: "Iqra",
    category: "Quran app",
    tileColor: "#7a4d30",
    image: "iqra.jpg",
    blurb: "Quran and Hadith with search in English and Bangla.",
  },
  {
    title: "Outlet Expense",
    category: "Point of sale",
    tileColor: "#d2ae88",
    blurb: "Point of sale screens for sales and purchase billing, with invoices and PDF export.",
  },
];

const jobs = [
  {
    title: "Astha IT",
    highlights: [
      "Ship features with a **spec-first Claude Code workflow**: plan, build, review, simplify, test.",
      "Built **login CAPTCHA end to end** and the core storefront features for Apex4u, plus its first test setup.",
      "Built **multi-tenant login**, permissions and user management for Gain.",
      "Integrated **Stripe Connect** and the registration approval workflow for Ummah Unite.",
    ],
  },
  {
    title: "Flarie AB",
    highlights: [
      "Built Studio features used in production by **thousands of brands**.",
      "Reworked the shared UI library and rolled it out to **3 of 14 microfrontends**.",
      "Kept core player app coverage **above 85%**, working test-first.",
    ],
  },
  {
    title: "Antopolis",
    highlights: [
      "Delivered **5+ full-stack client projects**, coordinating 4 developers and interns.",
      "**Mentored interns** in code review, design standards and debugging.",
    ],
  },
];

const home = {
  intro: "I build production web apps that thousands of brands and millions of players use",
  about:
    "I’m Muhammad Sheikh Rukon, a software engineer in Dhaka. I work across frontend and backend, and I test what I ship.",
  stats: [
    { number: 4, suffix: "M+", label: "Players", note: "Reached by the Flarie player app I helped maintain" },
    { number: 100, suffix: "%", label: "AI-native", note: "I plan, build, review and test with Claude Code on every project" },
    { number: 75, suffix: "%", label: "Lower latency", note: "On Fatoora’s API, by ending cross-region calls" },
  ],
};

const portraits = {
  portraitCartoon: { file: "toon.webp", alt: "Cartoon portrait of Rukon" },
  portraitPhoto: { file: "me.webp", alt: "Photo of Rukon" },
};

// Fields Payload re-validates on update; a record lacking one cannot be saved.
const required: Record<string, string[]> = {
  project: ["title", "subtitle", "link", "description"],
  experience: ["title", "duration", "location", "responsibilities"],
  education: ["title", "subtitle", "description"],
  home: ["title", "designations"],
};

// `false` and `0` are deliberate values, so they count as filled.
const isEmpty = (v: unknown) => v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length);

async function main() {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const localFiles = args.includes("--local-files");
  const confirmHost = args.find((a) => a.startsWith("--confirm-host="))?.split("=")[1];
  const unknown = args.filter((a) => !/^(--write|--local-files|--confirm-host=.+)$/.test(a));

  const db = parseDatabase(process.env.DATABASE_URI ?? "");
  if (!db) throw new Error("DATABASE_URI is missing or cannot be parsed.");
  console.log(`Database: ${db.name}\nHost: ${db.host}\nMode: ${write ? "WRITE" : "dry run"}`);
  if (process.env.PAYLOAD_DROP_DATABASE !== undefined) {
    throw new Error("PAYLOAD_DROP_DATABASE is set. Unset it: it makes Payload erase the database.");
  }

  if (unknown.length) throw new Error(`Unknown argument: ${unknown.join(" ")}`);
  if (localFiles && !db.local) throw new Error("--local-files only works with a localhost database.");
  if (!localFiles && !process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is missing, so uploads would land on the local disk.");
  }
  if (write && !db.local && confirmHost?.toLowerCase() !== db.host) {
    throw new Error(`Refusing to write to a remote database without --confirm-host=${db.host}`);
  }

  // Both must be set before the config loads: no Blob for local files, no type generation in scripts.
  if (localFiles) process.env.BLOB_READ_WRITE_TOKEN = "";
  Object.assign(process.env, { NODE_ENV: "production" });

  const { getPayload } = await import("payload");
  const { default: sharp } = await import("sharp");
  const { default: config } = await import("../payload.config");
  const resolved = await config;
  if (!write) {
    // Connecting would otherwise create missing collections and indexes.
    const { init } = resolved.db;
    resolved.db = {
      ...resolved.db,
      init: (args) =>
        Object.assign(init(args), {
          connectOptions: { autoIndex: false, autoCreate: false },
          ensureIndexes: false,
        }),
    };
  }
  const payload = await getPayload({ config: resolved });
  const runId = Date.now().toString(36);

  let changes = 0;
  const unmatched: string[] = [];
  const failures: string[] = [];
  const fail = (what: string, error: unknown) => {
    const reason = error instanceof Error ? error.message : String(error);
    failures.push(`${what}: ${reason}`);
    console.log(`FAILED ${what}: ${reason}`);
  };
  // Reports one write and runs it; a failure is recorded and the run carries on.
  const apply = async (what: string, data: object, run: () => Promise<unknown>) => {
    console.log(`${write ? "writing" : "would write"} ${what}: ${JSON.stringify(data)}`);
    try {
      if (write) await run();
      changes += 1;
    } catch (error) {
      fail(what, error);
    }
  };
  const check = (kind: string, what: string, doc: object) => {
    const lacking = required[kind].filter((key) => isEmpty((doc as Record<string, unknown>)[key]));
    if (!write && lacking.length) fail(what, `would be rejected, missing ${lacking.join(", ")}`);
  };

  // Matched by alt and filename stem: the suffix differs per run, and Payload may add its own.
  const findMedia = async (file: string, alt: string) => {
    const { name, ext } = path.parse(file);
    const pattern = new RegExp(`^redesign-${name}(-[a-z0-9]+)*\\${ext}$`);
    const { docs } = await payload.find({
      collection: "media",
      where: { alt: { equals: alt } },
      depth: 0,
      pagination: false,
    });
    return docs.find((d) => pattern.test(d.filename ?? ""));
  };

  const media = async (file: string, alt: string) => {
    const found = await findMedia(file, alt);
    if (found) return found.id;
    const data = await readFile(path.join(IMAGES, file));
    // Unique per run: an earlier half-finished upload must not block this one (Blob never overwrites).
    const parsed = path.parse(file);
    const name = `redesign-${parsed.name}-${runId}${parsed.ext}`;
    let id: string | number = `<${name}>`;
    console.log(`${write ? "writing" : "would write"} media ${name}: ${JSON.stringify({ alt })}`);
    if (write) {
      const mimetype = parsed.ext === ".webp" ? "image/webp" : "image/jpeg";
      const created = await payload.create({
        collection: "media",
        data: { alt },
        file: { name, data, mimetype, size: data.length },
      });
      id = created.id;
    }
    changes += 1;
    return id;
  };

  // The fields of `wanted` that `doc` has not filled yet; upload fields are uploaded on demand.
  const missing = async (doc: object, wanted: Record<string, unknown>) => {
    const data: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(wanted)) {
      if (!isEmpty((doc as Record<string, unknown>)[key])) continue;
      try {
        data[key] = typeof value === "function" ? await value() : value;
      } catch (error) {
        fail(`media for ${key}`, error);
      }
    }
    return data;
  };

  const fill = async (
    collection: "project" | "experience" | "education",
    wanted: ({ title: string } & Record<string, unknown>)[],
    listExtras = true
  ) => {
    const { docs } = await payload.find({ collection, locale: "en", depth: 0, pagination: false });
    const matched = new Set<unknown>();
    for (const { title, ...fields } of wanted) {
      // A localized title can be absent in English.
      const matches = docs.filter((d) => d.title?.trim() === title);
      matches.forEach((d) => matched.add(d.id));
      if (matches.length !== 1) {
        unmatched.push(`${collection} "${title}": ${matches.length} records`);
        continue;
      }
      const data = await missing(matches[0], fields);
      if (!Object.keys(data).length) continue;
      const what = `${collection} "${title}"`;
      check(collection, what, matches[0]);
      await apply(what, data, () =>
        payload.update({ collection, id: matches[0].id, locale: "en", depth: 0, data })
      );
    }
    if (!listExtras) return;
    for (const d of docs) {
      const label = d.title ? `"${d.title}"` : `${d.id} (no English title)`;
      if (!matched.has(d.id)) unmatched.push(`${collection} ${label}: in the database, not in the concept`);
    }
  };

  await fill(
    "project",
    projects.map(({ image, ...p }, i) => ({
      ...p,
      order: i + 1,
      ...(image && { image: () => media(image, `${p.title} home page`) }),
    }))
  );

  // Hidden, not deleted. Set even over an unticked box, which is the default rather than a choice.
  const tecnologia = await payload.find({
    collection: "project",
    where: { title: { like: "Tecnologia" } },
    depth: 0,
    pagination: false,
  });
  if (!tecnologia.docs.length) unmatched.push('project "Tecnologia" (to hide): 0 records');
  for (const d of tecnologia.docs) {
    if (d.hidden) continue;
    const what = `project "${d.title}"`;
    check("project", what, d);
    await apply(what, { hidden: true }, () =>
      payload.update({ collection: "project", id: d.id, depth: 0, data: { hidden: true } })
    );
  }

  await fill(
    "experience",
    jobs.map((j, i) => ({
      title: j.title,
      company: j.title,
      highlights: j.highlights.map((point) => ({ point })),
      order: i + 1,
    }))
  );

  // Other education records stay without an order, which keeps them off the page.
  await fill(
    "education",
    [
      {
        title: "BSc in Computer Science and Engineering",
        school: "National University (Daffodil Institute of IT)",
        years: "2020–2025",
        order: 1,
      },
    ],
    false
  );

  const current = await payload.findGlobal({ slug: "home", depth: 0 });

  // The same 1% rule as the Home hook, checked before anything is saved.
  if (!write) {
    try {
      const [cartoon, photo] = await Promise.all(
        Object.entries(portraits).map(async ([key, p]) => {
          const id = current[key as keyof typeof portraits];
          const stored = id
            ? await payload.findByID({ collection: "media", id: id as string, depth: 0 })
            : await findMedia(p.file, p.alt);
          const size = stored ?? (await sharp(path.join(IMAGES, p.file)).metadata());
          return (size.width ?? 0) / (size.height ?? 0);
        })
      );
      if (Math.abs(cartoon / photo - 1) > 0.01) fail("home portraits", "shapes do not match");
    } catch (error) {
      fail("home portraits", error);
    }
  }

  // Separate writes, so a rejected portrait does not take the text down with it.
  const groups = {
    "home text": home,
    "home portraits": Object.fromEntries(
      Object.entries(portraits).map(([key, p]) => [key, () => media(p.file, p.alt)])
    ),
  };
  for (const [what, wanted] of Object.entries(groups)) {
    const data = await missing(current, wanted);
    if (!Object.keys(data).length) continue;
    check("home", what, current);
    await apply(what, data, () => payload.updateGlobal({ slug: "home", depth: 0, data }));
  }

  console.log(`\nUnmatched:\n${unmatched.map((u) => `  ${u}`).join("\n") || "  none"}`);
  console.log(`Failed:\n${failures.map((f) => `  ${f}`).join("\n") || "  none"}`);
  console.log(`${changes} ${write ? "changes written" : "changes planned"}`);
  await payload.db.destroy?.();
  return failures.length ? 1 : 0;
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
);
