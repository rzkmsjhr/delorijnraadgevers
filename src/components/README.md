# Components

The components follow atomic design. The rules (levels, import direction, inventory, and class-override policy) are in [`DESIGN.md`](../../DESIGN.md#3-component-architecture-atomic-design).

| Folder | Level | Imports from |
|---|---|---|
| `atoms/` | Primitives (Button, Heading, Text, Photo, Section…) | atoms |
| `molecules/` | Small compositions (SectionHeader, FormField, PersonCard…) | atoms, `src/lib` |
| `organisms/` | Site chrome (Header, Footer, AiAssistantBar) | atoms, molecules, `src/lib` |
| `sections/` | Keystatic page blocks | atoms, molecules, `src/lib` |

`SectionRenderer.astro` maps Keystatic block discriminants to `sections/`. Run `npm run make:section <name>` to add a section.
