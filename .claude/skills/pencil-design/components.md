# shadcn Component Reference

## Layout & Navigation

| Component | ID | Key Properties |
|---|---|---|
| Sidebar | `PV1ln` | 256w, vertical, gap:16, pad:8, fill:`$--sidebar`, stroke right border |
| Sidebar Header | `6xhgh` | horizontal, fill_container, space_between, pad:8 |
| Sidebar Content | `47U5w` | vertical, fill_container both axes, gap:2, slot:[24cM4, jBcUh, qCCo8] |
| Sidebar Footer | `q9yup` | horizontal, space_between |
| Sidebar Section Title | `24cM4` | 240w, pad:8 |
| Sidebar Item/Active | `qCCo8` | 240w, horizontal, center, space_between, pad:[6,8], fill:`$--sidebar-accent`, gap:8, r:6 |
| Sidebar Item/Default | `jBcUh` | ref to `qCCo8`, fill:[] |
| Breadcrumb Item/Default | `KUk4t` | |
| Breadcrumb Item/Separator | `3s95S` | |
| Breadcrumb Item/Current | `FBqua` | |
| Breadcrumb Item/Ellipsis | `ctKFD` | |
| Pagination | `U5noB` | |
| Pagination Item/Active | `tjjQe` | |
| Pagination Item/Default | `vbQN4` | |
| Pagination Item/Ellipsis | `MqebB` | |
| Tabs | `PbofX` | horizontal, r:6, fill:`$--secondary`, pad:4, slot:[coMmv, QY0Ka] |
| Tab Item/Active | `coMmv` | fill:`$--background`, pad:[6,12], gap:8 |
| Tab Item/Inactive | `QY0Ka` | ref to `coMmv`, fill:[] |

## Sidebar Internal Structure

The Sidebar (`PV1ln`) children hierarchy:
```
Sidebar (PV1ln)
  Sidebar Header (6xhgh)
    Brand (1B158)
      Brand Logo (u7yK2) — 32x32, r:10, fill:$--sidebar-accent, contains icon
      Brand Name (3WFtr) — vertical
        Name (xFmFv) — text, 14px, 500 weight
        Description (f9xLx) — text, 12px, normal
    chevrons-up-down icon (DEU9D)
  Sidebar Content (47U5w) — slot for section titles and items
  Sidebar Footer (q9yup)
```

## Buttons

| Component | ID | Notes |
|---|---|---|
| Button/Default | `VSnC2` | fill:`$--primary`, pad:[8,16] |
| Button/Large/Default | `C3KOZ` | fill:`$--primary`, pad:[8,24] |
| Button/Secondary | `e8v1X` | fill:`$--secondary` |
| Button/Large/Secondary | `gou6u` | |
| Button/Destructive | `YKnjc` | fill:`$--destructive` |
| Button/Large/Destructive | `xPENL` | |
| Button/Outline | `C10zH` | fill:`$--background`, stroke border |
| Button/Large/Outline | `ghKmL` | |
| Button/Ghost | `3f2VW` | transparent |
| Button/Large/Ghost | `l7zpS` | |
| Icon Button/Default | `urnwK` | |
| Icon Button/Secondary | `PbuYK` | |
| Icon Button/Destructive | `EsgLk` | |
| Icon Button/Outline | `hXOUF` | |
| Icon Button/Large/Default | `ZIV1t` | |
| Icon Button/Large/Secondary | `AWqtD` | |
| Icon Button/Large/Destructive | `ilXCy` | |
| Icon Button/Large/Outline | `EXRaV` | |
| Icon Button/Large/Ghost | `WReIy` | |

## Cards

| Component | ID | Notes |
|---|---|---|
| Card | `pcGlv` | 360w, vertical, stroke:`$--border` |
| Card Action | `PiMGI` | |
| Card Plain | `fpgbn` | |
| Card Image | `JENPq` | |

## Tables

| Component | ID | Key Properties |
|---|---|---|
| Data Table | `shadcnDataTable` | vertical, fill_container(1024), center, gap:16, clip |
| Data Table Header | `KOEkG` | fill_container(1024), space_between |
| Data Table Footer | `RXiR9` | fill_container(1024), space_between |
| Table | `bG7YL` | vertical, fill_container(1024), h:300, r:8, fill:`$--background`, stroke border, slot:[LoAux] |
| Table Row | `LoAux` | horizontal, fill_container(1024), h:fit_content(44), stroke bottom border, slot:[FulCp, w3NML] |
| Table Cell | `FulCp` | fill_container(293), h:fit_content(44), center, pad:12, gap:8 |
| Table Column Header | `w3NML` | 293w, center, pad:12, gap:8, stroke bottom |

### Table Structure Pattern

```
Table (bG7YL) or Data Table (shadcnDataTable)
  Table Row (LoAux) — header row with column headers
    Table Column Header (w3NML) — for each column
  Table Row (LoAux) — data rows
    Table Cell (FulCp) — for each cell
      Text or component — cell content
```

## Form Elements

| Component | ID |
|---|---|
| Input Group/Default | `1415a` |
| Input Group/Filled | `uHFal` |
| Input/Default | `fEUdI` |
| Input/Filled | `AfQIN` |
| Select Group/Default | `w5c1O` |
| Select Group/Filled | `A4VOm` |
| Textarea Group/Default | `BjRan` |
| Textarea Group/Filled | `CrS3L` |
| Input OTP Group/Default | `02npo` |
| Input OTP Group/Filled | `rxp3e` |
| Combobox/Default | `cCfrk` |
| Checkbox/Checked | `ovuDP` |
| Radio/Selected | `LbK20` |
| Radio/Unselected | `D9Y8K` |
| Switch/Checked | `c8fiq` |
| Switch/Unchecked | `fcMl6` |

## Data Display

| Component | ID |
|---|---|
| Avatar/Text | `DpPVg` |
| Avatar/Image | `HWTb9` |
| Badge/Default | `UjXug` |
| Badge/Secondary | `WuUMk` |
| Badge/Destructive | `YvyLD` |
| Badge/Outline | `3IiAS` |
| Progress | `hahxH` |
| Tooltip | `lxrnE` |
| Accordion/Open | `pfIN1` / `spbsy` |
| Alert/Default | `QyzNg` / `K53jF` |

## Overlays

| Component | ID |
|---|---|
| Dialog | `OtykB` |
| Dropdown | `cTN8T` |
| Modal/Left | `oVUJY` |
| Modal/Center | `X6bmd` |
| Modal/Icon | `TfbzN` |

## Lists

| Component | ID |
|---|---|
| List Title | `j3KBf` |
| List Divider | `D24KC` |
| List Item/Checked | `2JGXl` |
| List Item/Unchecked | `qamCY` |
| List Search Box/Default | `O0rdg` |
| List Search Box/Filled | `I9z29` |
