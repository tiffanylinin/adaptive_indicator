# ActivityIndicator

Platform-adaptive spinner for web & WebView.  
Automatically renders the native-feel loader for each platform — no dependencies, ~3 KB.

| Platform | Style |
|---|---|
| iOS / iPadOS | Activity Indicator (blade spinner) |
| Android | Material Design circular progress |
| Desktop / unknown | CSS border spinner |

---

## Files

```
activity-indicator.js   ← ES module (import into your project)
index.html              ← standalone demo (open directly in browser)
```

---

## Quick start

### Option A — HTML attribute (zero JS)

```html
<script src="activity-indicator.js" type="module"></script>

<div data-spinner data-size="40" data-color="#5DCAA5"></div>
```

Force a specific platform:

```html
<div data-spinner data-platform="ios"></div>
<div data-spinner data-platform="android"></div>
```

### Option B — JS constructor

```js
import ActivityIndicator from './activity-indicator.js';

const spinner = new ActivityIndicator('#container', {
  size:     40,        // diameter in px        (default: 40)
  color:    '#5DCAA5', // any CSS colour         (default: '#5DCAA5')
  platform: 'auto',   // 'ios'|'android'|'default'|'auto'  (default: 'auto')
});
```

---

## API

| Method | Returns | Description |
|---|---|---|
| `show()` | `this` | Show the spinner |
| `hide()` | `this` | Hide (keeps DOM node) |
| `destroy()` | — | Remove from DOM |
| `setColor(hex)` | `this` | Update colour on the fly |
| `setSize(px)` | `this` | Update size on the fly |
| `ActivityIndicator.getPlatform()` | `string` | `'ios'` \| `'android'` \| `'default'` |

Methods return `this` for chaining:

```js
spinner.setColor('#ffffff').setSize(24).show();
```

---

## Common patterns

```js
// Show while fetching, hide when done
spinner.show();
await fetchData();
spinner.hide();

// Spinner inside a button
const btn = document.querySelector('#submit');
const spinner = new ActivityIndicator(btn, { size: 20, color: '#fff' });
spinner.hide();

btn.addEventListener('click', async () => {
  btn.disabled = true;
  spinner.show();
  await submit();
  spinner.hide();
  btn.disabled = false;
});

// Check platform manually
const platform = ActivityIndicator.getPlatform();
// → 'ios' | 'android' | 'default'
```

---

## WebView tip

If the native app already knows the platform, inject it before the page loads to skip UA parsing:

```swift
// iOS (WKWebView)
webView.evaluateJavaScript("window.PLATFORM = 'ios'")
```

Then read it in JS:

```js
platform: window.PLATFORM || 'auto'
```
