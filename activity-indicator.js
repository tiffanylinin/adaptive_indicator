/**
 * ActivityIndicator
 * iOS / Android / Web — platform-adaptive spinner
 *
 * ─── Quick start ─────────────────────────────────────────────────────────────
 *
 * 1. HTML attribute (auto-init, zero JS needed)
 *    <div data-spinner data-size="40" data-color="#5DCAA5"></div>
 *
 * 2. JS constructor
 *    const spinner = new ActivityIndicator('#container', { size: 40 });
 *    spinner.show();
 *    spinner.hide();
 *
 * 3. Force a specific platform
 *    new ActivityIndicator('#el', { platform: 'android' });
 *
 * ─── API ─────────────────────────────────────────────────────────────────────
 *  show()            Show the spinner
 *  hide()            Hide (keeps DOM node)
 *  destroy()         Remove from DOM
 *  setColor(hex)     Update colour on the fly
 *  setSize(px)       Update size on the fly
 *  getPlatform()     Static — returns 'ios' | 'android' | 'default'
 *
 * All instance methods return `this` for chaining.
 *
 * ─── Options ─────────────────────────────────────────────────────────────────
 *  size       number   Diameter in px          (default: 40)
 *  color      string   Any CSS colour          (default: '#5DCAA5')
 *  platform   string   'ios'|'android'|'default'|'auto'  (default: 'auto')
 *  blades     number   iOS blade count         (default: 12)
 *  duration   number   One rotation in ms      (default: 1000)
 */

class ActivityIndicator {

  // ─── Static platform detection ──────────────────────────────────────────────

  static getPlatform() {
    const ua = navigator.userAgent;
    if (/android/i.test(ua)) return 'android';
    if (/iphone|ipod/i.test(ua)) return 'ios';
    // iPadOS 13+ masquerades as desktop Safari — check touch points
    if (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return 'ios';
    return 'default';
  }

  // ─── Constructor ────────────────────────────────────────────────────────────

  constructor(target, options = {}) {
    this.el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!this.el) throw new Error(`ActivityIndicator: target not found — "${target}"`);

    this.options = Object.assign({
      size:     40,
      color:    '#5DCAA5',
      platform: 'auto',
      blades:   12,
      duration: 1000,
    }, options);

    const p = this.options.platform === 'auto'
      ? ActivityIndicator.getPlatform()
      : this.options.platform;

    this._platform = p;
    this._injectKeyframes();
    this._build(p);
  }

  // ─── Keyframe injection (once per page) ─────────────────────────────────────

  _injectKeyframes() {
    if (document.getElementById('ai-keyframes')) return;
    const style = document.createElement('style');
    style.id = 'ai-keyframes';
    style.textContent = `
      @keyframes ai-fade {
        0%   { opacity: 1;    }
        100% { opacity: 0.15; }
      }
      @keyframes ai-rotate {
        to { transform: rotate(360deg); }
      }
      @keyframes ai-dash {
        0%   { stroke-dasharray: 1,150;  stroke-dashoffset: 0;    }
        50%  { stroke-dasharray: 90,150; stroke-dashoffset: -35;  }
        100% { stroke-dasharray: 90,150; stroke-dashoffset: -124; }
      }
      @keyframes ai-spin {
        to { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  }

  // ─── Build ──────────────────────────────────────────────────────────────────

  _build(platform) {
    this.wrapper = document.createElement('div');
    Object.assign(this.wrapper.style, {
      display:    'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: '0',
    });

    if (platform === 'ios')     this._buildIOS();
    else if (platform === 'android') this._buildAndroid();
    else                        this._buildDefault();

    this.el.appendChild(this.wrapper);
  }

  // iOS — Activity Indicator (blade spinner)
  _buildIOS() {
    const { size, color, blades, duration } = this.options;
    const inner = document.createElement('div');
    Object.assign(inner.style, {
      position: 'relative',
      width:    `${size}px`,
      height:   `${size}px`,
    });

    for (let i = 0; i < blades; i++) {
      const blade = document.createElement('span');
      const angle = (360 / blades) * i;
      const delay = -((blades - i) / blades * (duration / 1000)).toFixed(3);
      Object.assign(blade.style, {
        position:        'absolute',
        left:            '50%',
        top:             '50%',
        width:           '11%',
        height:          '26%',
        marginLeft:      '-5.5%',
        marginTop:       '-13%',
        background:      color,
        borderRadius:    '999px',
        transformOrigin: 'center bottom',
        transform:       `rotate(${angle}deg) translateY(-80%)`,
        animation:       `ai-fade ${duration / 1000}s linear ${delay}s infinite`,
      });
      inner.appendChild(blade);
    }

    this.wrapper.appendChild(inner);
    this._inner = inner;
  }

  // Android — Material Design circular progress
  _buildAndroid() {
    const { size, color } = this.options;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('viewBox', '0 0 50 50');
    Object.assign(svg.style, {
      animation:       'ai-rotate 1.4s linear infinite',
      transformOrigin: 'center',
    });

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '25');
    circle.setAttribute('cy', '25');
    circle.setAttribute('r',  '20');
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke', color);
    circle.setAttribute('stroke-width', '4');
    circle.setAttribute('stroke-linecap', 'round');
    circle.setAttribute('stroke-dasharray', '1,150');
    circle.setAttribute('stroke-dashoffset', '0');
    Object.assign(circle.style, {
      animation: 'ai-dash 1.4s ease-in-out infinite',
    });

    svg.appendChild(circle);
    this.wrapper.appendChild(svg);
    this._svg    = svg;
    this._circle = circle;
  }

  // Default — CSS border spinner (desktop / unknown)
  _buildDefault() {
    const { size, color } = this.options;
    const ring = document.createElement('div');
    Object.assign(ring.style, {
      width:        `${size}px`,
      height:       `${size}px`,
      border:       `${Math.max(2, size * 0.08)}px solid #e0e0e0`,
      borderTop:    `${Math.max(2, size * 0.08)}px solid ${color}`,
      borderRadius: '50%',
      animation:    'ai-spin 0.8s linear infinite',
    });
    this.wrapper.appendChild(ring);
    this._ring = ring;
  }

  // ─── Public API ─────────────────────────────────────────────────────────────

  show() {
    this.wrapper.style.display = 'inline-flex';
    return this;
  }

  hide() {
    this.wrapper.style.display = 'none';
    return this;
  }

  destroy() {
    this.wrapper.remove();
  }

  setColor(color) {
    this.options.color = color;
    if (this._platform === 'ios') {
      this.wrapper.querySelectorAll('span').forEach(b => b.style.background = color);
    } else if (this._platform === 'android') {
      this._circle && this._circle.setAttribute('stroke', color);
    } else {
      this._ring && (this._ring.style.borderTopColor = color);
    }
    return this;
  }

  setSize(size) {
    this.options.size = size;
    // Rebuild is simplest — size affects multiple child elements
    this.wrapper.innerHTML = '';
    this._build(this._platform);
    return this;
  }
}

// ─── Auto-init via data attributes ──────────────────────────────────────────
// <div data-spinner data-size="40" data-color="#5DCAA5" data-platform="auto"></div>

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-spinner]').forEach(el => {
    new ActivityIndicator(el, {
      size:     parseInt(el.dataset.size, 10) || 40,
      color:    el.dataset.color    || '#5DCAA5',
      platform: el.dataset.platform || 'auto',
    });
  });
});

export default ActivityIndicator;
