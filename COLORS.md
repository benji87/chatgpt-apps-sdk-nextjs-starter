# Color System Documentation

This project uses a comprehensive color system based on the provided design system. The colors are organized into light and dark modes with semantic naming.

## Usage in Tailwind Classes

### Background Colors
```html
<!-- Primary backgrounds -->
<div class="bg-background-primary">White in light mode, Dark gray in dark mode</div>
<div class="bg-background-secondary">Light gray in light mode, Medium dark gray in dark mode</div>
<div class="bg-background-tertiary">Very light gray in light mode, Medium gray in dark mode</div>
```

### Text Colors
```html
<!-- Text colors -->
<h1 class="text-text-primary">Primary text (dark in light mode, white in dark mode)</h1>
<p class="text-text-secondary">Secondary text (medium gray)</p>
<span class="text-text-tertiary">Tertiary text (light gray)</span>
<div class="bg-black text-text-inverted">Inverted text on dark backgrounds</div>
```

### Icon Colors
```html
<!-- Icon colors -->
<svg class="text-icon-primary">Primary icons</svg>
<svg class="text-icon-secondary">Secondary icons</svg>
<svg class="text-icon-tertiary">Tertiary icons</svg>
```

### Accent Colors
```html
<!-- Accent colors (automatically adapt to light/dark mode) -->
<button class="bg-accent-blue text-white">Blue accent</button>
<button class="bg-accent-red text-white">Red accent</button>
<button class="bg-accent-orange text-white">Orange accent</button>
<button class="bg-accent-green text-white">Green accent</button>
```

## Color Values

### Light Mode
- **Background Primary**: `#FFFFFF` (White)
- **Background Secondary**: `#E8E8E8` (Light Gray)
- **Background Tertiary**: `#F3F3F3` (Very Light Gray)
- **Text Primary**: `#0D0D0D` (Dark Gray)
- **Text Secondary**: `#5D5D5D` (Medium Gray)
- **Text Tertiary**: `#8F8F8F` (Light Gray)
- **Accent Blue**: `#0285FF`
- **Accent Red**: `#E02E2A`
- **Accent Orange**: `#E25507`
- **Accent Green**: `#008635`

### Dark Mode
- **Background Primary**: `#212121` (Very Dark Gray)
- **Background Secondary**: `#303030` (Dark Gray)
- **Background Tertiary**: `#414141` (Medium Dark Gray)
- **Text Primary**: `#FFFFFF` (White)
- **Text Secondary**: `#CDCDCD` (Light Gray)
- **Text Tertiary**: `#AFAFAF` (Medium Light Gray)
- **Accent Blue**: `#0285FF` (Same as light mode)
- **Accent Red**: `#FF8583` (Lighter red)
- **Accent Orange**: `#FF9E6C` (Lighter orange)
- **Accent Green**: `#40C977` (Darker green)

## Implementation

The color system is implemented using:
1. **CSS Custom Properties** in `app/colors.css`
2. **Tailwind v4 Theme Configuration** for easy class usage
3. **Automatic Dark Mode Support** via the `.dark` class

## Dark Mode Toggle

To enable dark mode, add the `dark` class to your HTML element:
```html
<html class="dark">
  <!-- Your content -->
</html>
```

Or use JavaScript to toggle:
```javascript
document.documentElement.classList.toggle('dark');
```
