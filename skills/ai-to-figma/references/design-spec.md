# Design specification

Copy `assets/design-spec-template.md` into the task directory as `design.md`. Complete it before HTML implementation and update it when visual verification changes the design.

The spec is an implementation contract, not brainstorming notes.

## Required decisions

- Goal, audience, primary action, and success state.
- Reconstruction, adaptation, or independent-planning mode.
- Reference roles and target-file role.
- Web or mobile canvas and any explicit override.
- Section order and component hierarchy.
- Color roles, typography, spacing, radii, borders, shadows, and background layers.
- MingCute package version, icon names, and Regular/Filled state mappings.
- Visible copy and required states.
- iOS status-bar and home-indicator colors for mobile.
- Asset provenance and transparency requirements.
- Local implementation and capture constraints.
- Known approximations and measurable acceptance checks.

## Asset record

Create one record per non-generic image:

```markdown
### Asset: <name>
- Role:
- Composition critical: yes | no
- Identity critical: yes | no
- Transparency required: yes | no
- Source type: user original | project asset | first-party URL | image generation
- Source path or URL:
- Retrieval date:
- Processing:
- Final file:
- Display size:
- Validation: pending | passed | blocked
- Notes:
```

Do not mark an asset passed until the exact file referenced by HTML has been inspected. Generated-image chat previews and files outside the task workspace are not final assets.

## Icon record

Use MingCute Core for generic interface icons and record the exact authoring inputs:

```markdown
- Library: MingCute Core
- Package version:
- Default style: regular
- Icons:
  - <semantic role>: <icon-name> — regular | filled | regular → filled
- Exceptions: device-native system chrome | official brand asset | none
```

Do not list logos, product marks, people, or avatars as MingCute icons.
