

## Add Preset Label Quick-Select Buttons

### Change in `src/components/admin/CampManagement.tsx`

When editing a reserved room's label (lines ~1255-1267), add a row of preset buttons below the text input so admins can quickly pick common labels.

**After the Input + Check button row (line 1267), insert:**

```tsx
<div className="flex gap-1 flex-wrap">
  {["Pastorate", "Guest Suite", "Family Room"].map((preset) => (
    <button
      key={preset}
      type="button"
      onClick={() => { setRoomLabelValue(preset); }}
      className={`text-[10px] px-1.5 py-0.5 rounded border transition-colors ${
        roomLabelValue === preset
          ? "bg-amber-500/20 border-amber-500/50 text-amber-800"
          : "bg-muted/50 border-border text-muted-foreground hover:bg-muted"
      }`}
    >
      {preset}
    </button>
  ))}
</div>
```

Clicking a preset fills the input field with that label. The admin can still type a custom label or modify the preset before saving with the check button or Enter key. The currently matching preset gets a highlighted style.

Single insertion, one file.

