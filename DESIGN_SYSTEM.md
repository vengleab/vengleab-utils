# Shared UI architecture

Import application UI from `components/ui`. The components and their styles live together in `components/ui/`; `styles/index.css` supplies the global palette and fonts.

## Compose tool screens

| Need | Shared component |
| --- | --- |
| Tool title and description | `PageHeader` |
| Titled surface with actions and footer | `Panel` |
| Plain surface | `Card` with `padding`, `tone`, and `variant` |
| Repeated section heading | `SectionHeader` |
| Arrangement and spacing | `Stack`, `Grid`, `StatsGrid`, `Toolbar` |
| Form label, guidance, and error | `Field` |
| Standard controls | `Button`, `Input`, `Select`, `Textarea`, `SearchInput` |
| Binary or multi-option settings | `Toggle`, `ChoiceCard`, `SegmentGroup` |
| Results and explanations | `MetricCard`, `Text`, `Alert`, `EmptyState` |
| Tabular results | `Table`, `TableHead`, `TableBody`, `TableRow`, `TableHeader`, `TableCell` |

```tsx
<Panel title="Input" actions={<Button variant="secondary">Clear</Button>}>
  <Stack gap="lg">
    <Field label="Source" htmlFor="source">
      <Textarea id="source" font="mono" size="lg" />
    </Field>
    <Toolbar align="end">
      <Button>Convert</Button>
    </Toolbar>
  </Stack>
</Panel>
```

Core controls deliberately reject `className` and `style`. Use the typed props for appearance and layout: `variant`, `size`, `selected`, `font`, `width`, `grow`, `fullWidth`, `align`, and `direction`, as supported by each component. `DatePicker` and `InputMask` follow the same rule.

Tool pages may arrange unique layouts and render tool content such as a QR code, keyboard, chart, or exported code screenshot. Keep that content's styling local. Shared application surfaces, typography, state feedback, and controls belong in this system.

When a repeated UI need does not fit an existing component, add a named variant or reusable pattern in `components/ui`, then migrate the repeated uses. Avoid local copies of internal `ui-*` CSS classes.

## Enforcement

Run `npm run check:ui` to detect native form controls, shared control style overrides, and direct use of internal `ui-*` classes in tool pages. Production builds run this check automatically. TypeScript additionally rejects visual escape hatches on the core control APIs.
