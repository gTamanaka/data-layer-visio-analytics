# shadcn Design Tokens (Variables)

All variables support theming via Mode (Light/Dark), Base, and Accent axes.

## Surface Colors

| Variable | Light | Dark | Usage |
|---|---|---|---|
| `$--background` | `#fafafa` | `#0a0a0a` | Page background |
| `$--card` | `#fafafa` | `#171717` | Card background |
| `$--popover` | `#fafafa` | `#171717` | Popover/dropdown background |
| `$--muted` | `#f5f5f5` | `#262626` | Subtle backgrounds |
| `$--accent` | `#f5f5f5` | `#262626` | Accent backgrounds |
| `$--secondary` | `#f5f5f5` | `#262626` | Secondary backgrounds |

## Text Colors

| Variable | Light | Dark | Usage |
|---|---|---|---|
| `$--foreground` | `#0a0a0a` | — | Primary text |
| `$--card-foreground` | `#0a0a0a` | `#fafafa` | Card text |
| `$--popover-foreground` | `#0a0a0a` | `#fafafa` | Popover text |
| `$--muted-foreground` | `#737373` | `#a3a3a3` | Secondary/subtle text |
| `$--accent-foreground` | `#171717` | `#fafafa` | Accent text |
| `$--secondary-foreground` | `#171717` | `#fafafa` | Secondary text |

## Brand Colors

| Variable | Light | Dark | Usage |
|---|---|---|---|
| `$--primary` | `#20bccc` | — | Primary actions, CTA |
| `$--primary-foreground` | `#fafafa` | `#171717` | Text on primary |
| `$--destructive` | `#e7000b` | `#ff666999` | Destructive actions |

## Borders & Inputs

| Variable | Light | Dark | Usage |
|---|---|---|---|
| `$--border` | `#e5e5e5` | `#ffffff1a` | Borders, dividers |
| `$--input` | `#e5e5e5` | `#ffffff1a` | Input borders |
| `$--ring` | `#a3a3a3` | `#737373` | Focus rings |

## Sidebar-Specific

| Variable | Light | Dark | Usage |
|---|---|---|---|
| `$--sidebar` | `#fafafa` | `#18181b` | Sidebar background |
| `$--sidebar-foreground` | `#09090b` | `#fafafa` | Sidebar text |
| `$--sidebar-accent` | `#f4f4f4` | `#2a2a30` | Active item background |
| `$--sidebar-accent-foreground` | `#18181b` | `#fafafa` | Active item text |
| `$--sidebar-border` | `#e4e4e7` | `#ffffff1a` | Sidebar border |
| `$--sidebar-primary` | `#18181b` | `#1447e6` | Sidebar primary |
| `$--sidebar-primary-foreground` | `#fafafa` | `#fafafa` | Sidebar primary text |
| `$--sidebar-ring` | `#71717a` | `#71717a` | Sidebar focus ring |

## Utility

| Variable | Value | Usage |
|---|---|---|
| `$--black` | `#000000` | Pure black |
| `$--white` | `#ffffffff` | Pure white |

## Theme Axes

### Mode
- `Light` (default)
- `Dark`

### Base (affects neutral palette)
- `Neutral` (default)
- `Gray`
- `Stone`
- `Zinc`
- `Slate`

### Accent (affects primary/ring colors)
- `Default` (default)
- `Red`, `Rose`, `Orange`, `Green`, `Blue`, `Yellow`, `Violet`

## Typography Defaults

- **Font family**: `Inter`
- **Heading weight**: `600`
- **Body weight**: `normal` (400)
- **Common sizes**: 12px (caption), 14px (body/sidebar), 16px (body large), 18px (h3), 24px (h2), 30px+ (h1)
- **Line heights**: Use ratio format (e.g., `1.5` = 150% of font size)
