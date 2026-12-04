/* @ds-bundle: {"format":4,"namespace":"Curator","components":[{"name":"Button"},{"name":"Swatch"}]} */
(function () {
  var React = window.React, h = React.createElement;
  var reduce = function () { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); };
  var uid = 0;
  function useFilterId(prefix) {
    var ref = React.useRef(null);
    if (ref.current === null) { uid += 1; ref.current = prefix + '-' + uid; }
    return ref.current;
  }

  /* The ripple: drifts the noise field under the displacement map in a small loop and swells
     the displacement a touch, then eases both back to zero so the edge settles to its rest shape. */
  function useRipple(baseScale, opts) {
    var off = React.useRef(null), disp = React.useRef(null), st = React.useRef({ amp: 0, t: 0, target: 0, raf: 0, last: 0 });
    var drift = opts.drift, swell = opts.swell, speed = opts.speed;
    function frame(now) {
      var s = st.current;
      var dt = s.last ? Math.min(48, now - s.last) / 1000 : 0; s.last = now;
      s.t += dt * speed;
      s.amp += (s.target - s.amp) * Math.min(1, dt * 3.2);
      if (off.current) {
        off.current.setAttribute('dx', (Math.sin(s.t) * drift * s.amp).toFixed(2));
        off.current.setAttribute('dy', (Math.cos(s.t * 0.8) * drift * 0.6 * s.amp).toFixed(2));
      }
      if (disp.current) disp.current.setAttribute('scale', (baseScale + swell * s.amp).toFixed(2));
      if (s.target === 0 && s.amp < 0.004) {
        s.amp = 0; s.raf = 0; s.last = 0;
        if (off.current) { off.current.setAttribute('dx', '0'); off.current.setAttribute('dy', '0'); }
        if (disp.current) disp.current.setAttribute('scale', String(baseScale));
        return;
      }
      s.raf = requestAnimationFrame(frame);
    }
    function set(v) {
      var s = st.current; s.target = v;
      if (v && reduce()) { s.target = 0; return; }
      if (!s.raf) s.raf = requestAnimationFrame(frame);
    }
    React.useEffect(function () { return function () { if (st.current.raf) cancelAnimationFrame(st.current.raf); }; }, []);
    return { off: off, disp: disp, on: function () { set(1); }, offHover: function () { set(0); } };
  }

  function TextureFilter(p) {
    var region = p.tall ? { filterUnits: 'userSpaceOnUse', x: '-4%', y: '-150%', width: '108%', height: '400%' } : { x: '-6%', y: '-25%', width: '112%', height: '150%' };
    return h('filter', Object.assign({ id: p.id, colorInterpolationFilters: 'sRGB' }, region),
      h('feTurbulence', { type: 'fractalNoise', baseFrequency: p.freq, numOctaves: 3, seed: p.seed, result: 'noise' }),
      h('feOffset', { ref: p.offRef, in: 'noise', dx: 0, dy: 0, result: 'drift' }),
      h('feDisplacementMap', { ref: p.dispRef, in: 'SourceGraphic', in2: 'drift', scale: p.scale, xChannelSelector: 'R', yChannelSelector: 'G' }));
  }

  function Button(props) {
    var variant = props.variant || 'primary', fullWidth = !!props.fullWidth;
    var rest = {}; for (var k in props) if (k !== 'variant' && k !== 'fullWidth' && k !== 'children' && k !== 'className') rest[k] = props[k];
    var id = useFilterId('cu-tex');
    var tertiary = variant === 'tertiary';
    var r = useRipple(tertiary ? 6 : 7, tertiary ? { drift: 9, swell: 1.2, speed: 2.2 } : { drift: 7, swell: 1.4, speed: 1.6 });
    var shape = tertiary
      ? h('svg', { className: 'cu-btn-line', 'aria-hidden': true, focusable: 'false' },
          h('defs', null, h(TextureFilter, { id: id, freq: '0.0216', seed: 1053, scale: 6, offRef: r.off, dispRef: r.disp, tall: true })),
          h('g', { filter: 'url(#' + id + ')' }, h('line', { x1: '0', y1: '3.5', x2: '100%', y2: '3.5' })))
      : h('svg', { className: 'cu-btn-shape', 'aria-hidden': true, focusable: 'false' },
          h('defs', null, h(TextureFilter, { id: id, freq: variant === 'secondary' ? '0.0126 0.0111' : '0.0111', seed: 1053, scale: 7, offRef: r.off, dispRef: r.disp })),
          h('g', { filter: 'url(#' + id + ')' }, h('rect', { x: variant === 'secondary' ? '0.5' : '0', y: variant === 'secondary' ? '0.5' : '0', width: '100%', height: '100%' })));
    var cls = ['cu-btn', 'cu-btn-' + variant, fullWidth ? 'cu-btn-full' : null, props.className].filter(Boolean).join(' ');
    var enter = function (e) { r.on(); if (props.onMouseEnter) props.onMouseEnter(e); };
    var leave = function (e) { r.offHover(); if (props.onMouseLeave) props.onMouseLeave(e); };
    var focus = function (e) { if (e.target.matches && e.target.matches(':focus-visible')) r.on(); if (props.onFocus) props.onFocus(e); };
    var blur = function (e) { r.offHover(); if (props.onBlur) props.onBlur(e); };
    return h('button', Object.assign({ type: 'button' }, rest, { className: cls, onMouseEnter: enter, onMouseLeave: leave, onFocus: focus, onBlur: blur }),
      tertiary ? null : shape,
      h('span', { className: 'cu-btn-label' }, props.children, tertiary ? shape : null));
  }

  var LIGHT = { '#fff': 1, '#ffffff': 1, 'white': 1 };
  function Swatch(props) {
    var color = props.color || '#000000', size = props.size || 75;
    var outlined = props.outlined != null ? props.outlined : !!LIGHT[String(color).toLowerCase()];
    var id = useFilterId('cu-sw');
    return h('figure', { className: 'cu-swatch' + (props.className ? ' ' + props.className : ''), style: { width: size } },
      h('svg', { className: 'cu-swatch-disc', width: size, height: size, viewBox: '0 0 75 75', role: 'img', 'aria-label': (props.name || 'Colour') + ' ' + color },
        h('defs', null, h('filter', { id: id, x: '0', y: '0', width: '75', height: '75', filterUnits: 'userSpaceOnUse', colorInterpolationFilters: 'sRGB' },
          h('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.0111', numOctaves: 3, seed: 3789, result: 'noise' }),
          h('feDisplacementMap', { in: 'SourceGraphic', in2: 'noise', scale: 8, xChannelSelector: 'R', yChannelSelector: 'G' }))),
        h('g', { filter: 'url(#' + id + ')' },
          h('circle', outlined ? { cx: 37.5, cy: 37.5, r: 33, fill: color, stroke: 'var(--stone, #bebebe)' } : { cx: 37.5, cy: 37.5, r: 33.5, fill: color }))),
      (props.name || props.showValue) ? h('figcaption', null,
        props.name ? h('span', { className: 'cu-swatch-name' }, props.name) : null,
        props.showValue ? h('span', { className: 'cu-swatch-value' }, String(color).toUpperCase()) : null) : null);
  }

  window.Curator = Object.assign(window.Curator || {}, { Button: Button, Swatch: Swatch });
})();
