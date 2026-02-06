# Authentication Design System

## Aesthetic Direction: Soft Editorial

**Tone**: Refined, modern, accessible
**Inspiration**: Editorial magazines, SaaS dashboards
**Goal**: Professional yet approachable

## Visual Language

### Color Palette

```
Primary Gradient:
  from-blue-600 to-indigo-600
  
Background Layers:
  - Base: slate-50 → blue-50/30 → indigo-50/50
  - Decorative orbs: blue/indigo/purple-400 with 10% opacity, 3xl blur
  - Grid overlay: 1.5% opacity, 48px spacing

Cards:
  - Light: white/80 with backdrop-blur
  - Dark: slate-900/80 with backdrop-blur
  - Border: slate-200/60 (light), slate-800/60 (dark)
  - Shadow: xl shadow for depth
```

### Typography

```
Headings:
  - Font: Geist Sans (system default)
  - Size: 3xl (main brand), 2xl (card titles)
  - Weight: bold (700)
  - Treatment: Gradient text (slate-900 → slate-700)

Body:
  - Size: sm to base
  - Color: muted-foreground for secondary text
  - Labels: semibold for emphasis
```

### Spacing & Layout

```
Container:
  - Max width: 28rem (448px)
  - Padding: 1.5rem horizontal, 3rem vertical
  - Centered: flex items-center justify-center

Card Structure:
  - Gap between sections: 1.5rem
  - Inner padding: 1.5rem
  - Form fields: 1rem spacing
  - Rounded corners: xl (12px)
```

### Animations

```
Page Entry:
  - animate-in fade-in duration-500
  
Error Messages:
  - fade-in slide-in-from-top-1 duration-300
  
Password Strength:
  - Color transitions: duration-300
  - Width animations: flex-1 with rounded-full
  
Buttons:
  - Hover: scale-[1.02]
  - Shadow transition: duration-200
  - Shadow expansion: lg → xl on hover
```

## Component Patterns

### Input Fields
```tsx
<div className="relative">
  <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" />
  <Input className="pl-10" />
</div>
```
- Icon positioned absolutely 12px from left
- Input padding-left to accommodate icon
- Consistent 16px icon size

### Buttons
```tsx
<Button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 
                   hover:from-blue-700 hover:to-indigo-700 
                   shadow-lg shadow-blue-500/25
                   hover:shadow-xl hover:shadow-blue-500/30
                   hover:scale-[1.02] transition-all duration-200">
```
- Full width for primary actions
- Gradient background with darker hover state
- Colored shadow matching gradient
- Subtle scale on hover for tactile feel

### Password Strength Indicator
```tsx
<div className="flex gap-1">
  {[1,2,3,4].map(level => (
    <div className={cn(
      "h-1.5 flex-1 rounded-full transition-all duration-300",
      passwordStrength >= level ? colorClass : "bg-slate-200"
    )} />
  ))}
</div>
```
- 4 segments for granular feedback
- Color progression: red → orange → yellow → green
- Smooth transitions between states
- Visual + text feedback combination

### Validation Feedback
```tsx
{req.met ? 
  <Check className="h-3 w-3" /> : 
  <X className="h-3 w-3" />
}
```
- Green checkmark when requirement met
- Gray X when not met
- Color transitions on state change
- Paired with descriptive text

## Background Elements

### Decorative Orbs
```
Position: Fixed corners and center
Size: 20rem (320px)
Blur: 3xl (64px)
Colors:
  - Top-right: blue-400/10
  - Bottom-left: indigo-400/10
  - Center: purple-400/5
```

### Grid Pattern
```css
backgroundImage: linear-gradient(
  rgba(99, 102, 241, 0.1) 1px, 
  transparent 1px
)
backgroundSize: 48px 48px
opacity: 0.015 (light) / 0.03 (dark)
```

## Interaction States

### Focus
- Ring: ring-ring/50 with 3px width
- Border: border-ring
- Smooth transition

### Disabled
- Pointer events: none
- Cursor: not-allowed
- Opacity: 50%

### Loading
- Spinner animation
- Disabled inputs
- Button text changes
- Loading icon appears

### Error
- Border: destructive color
- Background: destructive/10
- Icon: X or alert triangle
- Message: text-destructive

### Success
- Toast notification
- Green checkmarks
- Redirect with smooth transition

## Accessibility

- Proper label associations
- ARIA attributes on form controls
- Focus visible states
- Color contrast WCAG AA compliant
- Keyboard navigation support
- Screen reader friendly error messages

## Responsive Behavior

- Mobile: Full viewport height, 6 padding
- Desktop: Centered card with decorative background
- Consistent at all breakpoints
- Touch-friendly tap targets (44px minimum)

## Dark Mode Support

All components support dark mode via:
- CSS variables for colors
- dark: prefix for Tailwind classes
- Semantic color tokens (background, foreground, etc.)
- Adjusted opacity for glass effects
