# Éolas Tutor Starter

An Astro starter kit for generating lessons, flashcards and quizzes from markdown revision notes. Integrated with MDX to enable interactive components, including stepped and tabbed components to split concepts into easy to understand segments. MDX also provides maths equation functonality and a SMILES Drawer to show chemical structures. An SVG component allows the use of vector images that can be zoomed in/out without image degredation.

Lesson, flashcard and quiz progress is stored using IndexedDB, with an easy-to-digest overview of progress given to users. Users have full control over whether to retain progress indefinitely.

As content is stored as markdown (MDX) files in the 'content' folder, users can organise documents manually into relevant folders or use an LLM to sort and categorise files. The AGENTS.md file provides clear instructions to LLMs on the optimal structure, required frontmatter, available tools and components.

To use an LLM, simply point your chosen model at the 'content' folder and ask it to run the 'Eolas Digest' skill (which is accessible to LLMs at the root of the project).

## 🧞 Astro Commands for Developers

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |
