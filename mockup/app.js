(() => {
  'use strict';

  const ATTRS = [
    {id: 'damageLevel', label: 'damageLevel'},
    {id: 'severity', label: 'severity'},
  ];

  const ICON_SVG = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s7-6.2 7-11.2A7 7 0 1 0 5 9.8C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.2"/></svg>',
    circle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="7.5"/></svg>',
    square: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="5" width="14" height="14" rx="1.5"/></svg>',
    triangle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 5l8 14H4z"/></svg>',
    building: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 20V8l7-4 7 4v12"/><path d="M9 20v-6h6v6M9 10h.01M15 10h.01M12 10h.01M9 13h.01M15 13h.01M12 13h.01"/></svg>',
    car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 14h16l-1.2-4.2A2 2 0 0 0 16.9 8H7.1a2 2 0 0 0-1.9 1.8L4 14z"/><path d="M6 17h12M7.5 14v3.5M16.5 14v3.5"/></svg>',
    tree: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21v-6"/><path d="M12 15c-4 0-6-3-6-5.5S9 5 12 7c3-2 6-.5 6 2.5S16 15 12 15z"/></svg>',
    warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 4l9 16H3z"/><path d="M12 10v4M12 16.5h.01"/></svg>',
    fire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20c3.5 0 6-2.2 6-5.5 0-3-2-4.5-3.2-6.2C13.5 11 13 12 12 12c1-3 0-6-2-8 0 3-4 5.5-4 10 0 3.5 2.5 6 6 6z"/></svg>',
    flood: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 15c1.5 1.4 3 1.4 4.5 0s3-1.4 4.5 0 3 1.4 4.5 0 3-1.4 4.5 0"/><path d="M4 19c1.5 1.4 3 1.4 4.5 0s3-1.4 4.5 0 3 1.4 4.5 0 3-1.4 4.5 0"/><path d="M12 4c2 3 4 5.2 4 8a4 4 0 1 1-8 0c0-2.8 2-5 4-8z"/></svg>',
    hospital: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/></svg>',
    site: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 18h16M6 18V9l6-4 6 4v9"/><path d="M10 18v-5h4v5"/></svg>',
  };

  const ICONS = [
    ['pin', 'Pin'],
    ['circle', 'Circle'],
    ['square', 'Square'],
    ['triangle', 'Triangle'],
    ['site', 'Site'],
    ['building', 'Building'],
    ['car', 'Vehicle'],
    ['tree', 'Vegetation'],
    ['warning', 'Warning'],
    ['fire', 'Fire'],
    ['flood', 'Flood'],
    ['hospital', 'Hospital'],
  ];

  const ICON_IDS = new Set(ICONS.map(([id]) => id));

  const FORM_ICON = {
    site: 'site',
    building: 'building',
    vehicle: 'car',
    vegetation: 'tree',
  };

  const EYE_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3l18 18M10.5 10.7A3 3 0 0 0 12 15a3 3 0 0 0 2.5-4.3M4 8c.9-1.2 2.7-3.2 5.2-4.2M20 8c-.7-1-2-2.4-3.8-3.4M12 19c-4.2 0-7.4-2.4-9.2-4.4M12 19c4.2 0 7.4-2.4 9.2-4.4"/></svg>';

  let seq = 1;
  const uid = (p = 'id') => `${p}-${seq++}`;

  const style = (over = {}) => {
    const base = {
      icon: {mode: 'fixed', value: 'pin'},
      fill: {mode: 'fixed', value: '#4A90D9'},
      stroke: {mode: 'fixed', value: '#1D1D1F'},
      size: {mode: 'fixed', value: 8},
      opacity: {mode: 'fixed', value: 80},
    };
    const next = structuredClone(base);
    for (const [k, v] of Object.entries(over)) {
      if (v && typeof v === 'object' && 'mode' in v) next[k] = {...v};
      else next[k] = {...next[k], value: v};
    }
    return next;
  };

  const rule = (name, condition, styl, extra = {}) => ({
    id: uid('st'),
    name,
    condition: condition || '',
    perField: false,
    style: styl || style(),
    fields: {},
    ...extra,
  });

  const fieldCfg = (visible, mode, styles) => ({
    visible,
    mode,
    styles,
  });

  const FORMS = [
    {
      id: 'site',
      name: 'Site',
      showOnMap: true,
      mode: 'conditional',
      spatialFields: [
        {id: 'boundary', name: 'Boundary', geom: 'Polygon'},
        {id: 'centroid', name: 'Centroid', geom: 'Point'},
      ],
      styles: [
        rule('High damage', "{damageLevel} == 'high'", style({
          icon: 'warning',
          fill: '#C0392B',
          stroke: '#6B1111',
          size: 12,
          opacity: 90,
        })),
        rule('Default', '', style({
          icon: 'site',
          fill: '#6B8EAD',
          stroke: '#243140',
          size: 8,
          opacity: 70,
        })),
      ],
    },
    {
      id: 'building',
      name: 'Building',
      showOnMap: true,
      mode: 'simple',
      spatialFields: [
        {id: 'footprint', name: 'Footprint', geom: 'Polygon'},
        {id: 'entrance', name: 'Entrance', geom: 'Point'},
      ],
      styles: [
        rule('Default', '', style({
          icon: 'building',
          fill: '#B0893A',
          stroke: '#4A3414',
          size: 9,
          opacity: 85,
        }), {
          perField: true,
          fields: {
            footprint: fieldCfg(true, 'simple', [
              rule('Default', '', style({
                icon: 'square',
                fill: '#B0893A',
                stroke: '#4A3414',
                size: 9,
                opacity: 80,
              })),
            ]),
            entrance: fieldCfg(true, 'conditional', [
              rule('High Damage Style', "{damageLevel} == 'high'", style({
                icon: 'warning',
                fill: '#E74C3C',
                stroke: '#7B1C14',
                size: 14,
                opacity: 95,
              })),
              rule('Default', '', style({
                icon: 'pin',
                fill: '#7F8C8D',
                stroke: '#2C3E50',
                size: 8,
                opacity: 80,
              })),
            ]),
          },
        }),
      ],
    },
    {
      id: 'vehicle',
      name: 'Vehicle',
      showOnMap: true,
      mode: 'simple',
      spatialFields: [{id: 'location', name: 'Location', geom: 'Point'}],
      styles: [
        rule('Default', '', style({
          icon: 'car',
          fill: '#2C6BED',
          stroke: '#102A63',
          size: 10,
          opacity: 90,
        })),
      ],
    },
    {
      id: 'vegetation',
      name: 'Vegetation',
      showOnMap: false,
      mode: 'simple',
      spatialFields: [{id: 'extent', name: 'Extent', geom: 'Polygon'}],
      styles: [
        rule('Default', '', style({
          icon: 'tree',
          fill: '#2E8B57',
          stroke: '#0F3D24',
          size: 8,
          opacity: 75,
        })),
      ],
    },
  ];

  const sel = {
    formId: 'site',
    formStyleId: null,
    fieldId: null,
    fieldStyleId: null,
  };

  let pendingConfirm = null;
  let editingName = null;

  const $ = (id) => document.getElementById(id);
  const finder = () => $('finder');

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));

  const formById = (id) => FORMS.find((f) => f.id === id);
  const currentForm = () => formById(sel.formId);
  const multiField = (form) => form.spatialFields.length > 1;
  const lastIndex = (arr) => arr.length - 1;

  const formStyle = (form) => {
    if (!form) return null;
    return form.styles.find((s) => s.id === sel.formStyleId) || form.styles[0];
  };

  const fieldConf = (form, styl, fieldId) => {
    if (!styl || !styl.perField) return null;
    return styl.fields[fieldId] || null;
  };

  const fieldStyle = (conf) => {
    if (!conf) return null;
    return conf.styles.find((s) => s.id === sel.fieldStyleId) || conf.styles[0];
  };

  function ensureSel() {
    const form = currentForm();
    if (!form) {
      sel.formStyleId = sel.fieldId = sel.fieldStyleId = null;
      return;
    }
    if (!form.styles.some((s) => s.id === sel.formStyleId)) {
      sel.formStyleId = form.styles[0].id;
    }
    const styl = formStyle(form);
    const canPerField = multiField(form);
    if (!canPerField || !styl.perField) {
      sel.fieldId = null;
      sel.fieldStyleId = null;
      return;
    }
    if (!form.spatialFields.some((f) => f.id === sel.fieldId)) {
      sel.fieldId = form.spatialFields[0].id;
    }
    const conf = fieldConf(form, styl, sel.fieldId);
    if (!conf) {
      sel.fieldStyleId = null;
      return;
    }
    if (!conf.styles.some((s) => s.id === sel.fieldStyleId)) {
      sel.fieldStyleId = conf.styles[0].id;
    }
  }

  function editorTarget() {
    const form = currentForm();
    if (!form) return null;
    const styl = formStyle(form);
    if (!styl) return null;
    if (styl.perField && sel.fieldId) {
      const conf = fieldConf(form, styl, sel.fieldId);
      const fs = fieldStyle(conf);
      const field = form.spatialFields.find((f) => f.id === sel.fieldId);
      return fs
        ? {style: fs.style, rule: fs, scope: 'field', field, conf}
        : null;
    }
    return {style: styl.style, rule: styl, scope: 'form'};
  }

  function copyStyleToFields(form, styl) {
    styl.fields = {};
    for (const f of form.spatialFields) {
      styl.fields[f.id] = fieldCfg(true, 'simple', [
        rule('Default', '', structuredClone(styl.style)),
      ]);
    }
  }

  function confirmDlg({title, body, ok = 'Confirm'}, onOk) {
    pendingConfirm = onOk;
    $('modal-title').textContent = title;
    $('modal-body').textContent = body;
    $('modal').querySelector('[data-modal="ok"]').textContent = ok;
    $('modal').hidden = false;
  }

  function closeModal() {
    pendingConfirm = null;
    $('modal').hidden = true;
  }

  function setFormMode(form, mode) {
    if (form.mode === mode) return;
    if (mode === 'conditional') {
      form.mode = 'conditional';
      if (form.styles.length === 1) {
        const fallback = form.styles[0];
        fallback.name = fallback.name || 'Default';
        const copy = rule('Style 1', "{damageLevel} == 'high'", structuredClone(fallback.style));
        form.styles.unshift(copy);
        sel.formStyleId = copy.id;
      }
      render();
      return;
    }
    confirmDlg(
      {
        title: 'Switch to Simple?',
        body: 'Extra styles will be discarded. The last style in the list (the fallback) is kept.',
        ok: 'Switch to Simple',
      },
      () => {
        form.mode = 'simple';
        form.styles = [form.styles[form.styles.length - 1]];
        form.styles[0].condition = '';
        sel.formStyleId = form.styles[0].id;
        render();
      }
    );
  }

  function setFieldMode(conf, mode) {
    if (conf.mode === mode) return;
    if (mode === 'conditional') {
      conf.mode = 'conditional';
      if (conf.styles.length === 1) {
        const fallback = conf.styles[0];
        const copy = rule('Style 1', "{damageLevel} == 'high'", structuredClone(fallback.style));
        conf.styles.unshift(copy);
        sel.fieldStyleId = copy.id;
      }
      render();
      return;
    }
    confirmDlg(
      {
        title: 'Switch to Simple?',
        body: 'Extra field styles will be discarded. The last style (fallback) is kept.',
        ok: 'Switch to Simple',
      },
      () => {
        conf.mode = 'simple';
        conf.styles = [conf.styles[conf.styles.length - 1]];
        conf.styles[0].condition = '';
        sel.fieldStyleId = conf.styles[0].id;
        render();
      }
    );
  }

  function setPerField(form, styl, on) {
    if (on === styl.perField) return;
    if (on) {
      styl.perField = true;
      copyStyleToFields(form, styl);
      sel.fieldId = form.spatialFields[0].id;
      sel.fieldStyleId = styl.fields[sel.fieldId].styles[0].id;
      render();
      return;
    }
    confirmDlg(
      {
        title: 'Turn off per-field styling?',
        body: 'Per-field styles will be discarded. All spatial fields will use the shared style again.',
        ok: 'Discard per-field styles',
      },
      () => {
        styl.perField = false;
        styl.fields = {};
        sel.fieldId = null;
        sel.fieldStyleId = null;
        render();
      }
    );
  }

  function addStyle(list, afterSelectedId) {
    const source =
      list.find((s) => s.id === afterSelectedId) || list[list.length - 1];
    const n = list.length;
    const neu = rule(`Style ${n}`, "{damageLevel} == 'high'", structuredClone(source.style));
    list.splice(Math.max(0, list.length - 1), 0, neu);
    return neu.id;
  }

  function removeStyle(list, id) {
    if (list.length < 2) return id;
    const i = list.findIndex((s) => s.id === id);
    if (i < 0) return id;
    list.splice(i, 1);
    return list[Math.min(i, list.length - 1)].id;
  }

  function moveStyle(list, from, to) {
    if (to < 0 || to >= list.length || from === to) return;
    const [row] = list.splice(from, 1);
    list.splice(to, 0, row);
  }

  function swatch(st) {
    if (st.fill.mode === 'expression') return '<span class="swatch fx"></span>';
    const fill = esc(st.fill.value);
    const stroke = st.stroke.mode === 'fixed' ? esc(st.stroke.value) : '#111';
    return `<span class="swatch" style="--swatch-fill:${fill};--swatch-stroke:${stroke};opacity:${(st.opacity.mode === 'fixed' ? st.opacity.value : 80) / 100}"></span>`;
  }

  function iconSvg(id) {
    return ICON_SVG[id] || ICON_SVG.pin;
  }

  function renderBreadcrumb() {
    const form = currentForm();
    if (!form) {
      $('breadcrumb').innerHTML = 'Select a form';
      return;
    }
    const parts = [`<strong>${esc(form.name)}</strong>`];
    if (form.mode === 'conditional') {
      const st = formStyle(form);
      if (st) parts.push(esc(st.name));
    }
    const st = formStyle(form);
    if (st && st.perField && sel.fieldId) {
      const field = form.spatialFields.find((f) => f.id === sel.fieldId);
      if (field) parts.push(esc(field.name));
      const conf = fieldConf(form, st, sel.fieldId);
      if (conf && conf.mode === 'conditional') {
        const fs = fieldStyle(conf);
        if (fs) parts.push(esc(fs.name));
      }
    }
    $('breadcrumb').innerHTML = parts.join(' <span aria-hidden="true">/</span> ');
  }

  function renderStyleList(list, selectedId, opts) {
    const {scope, hideCondition} = opts;
    const items = list
      .map((st, i) => {
        const fallback = i === lastIndex(list) && list.length > 1;
        const selected = st.id === selectedId ? ' is-selected' : '';
        const editing = editingName && editingName.scope === scope && editingName.id === st.id;
        const nameEl = editing
          ? `<input class="name-input" data-act="rename" data-scope="${scope}" data-id="${st.id}" value="${esc(st.name)}">`
          : `<span class="item-title"><span data-act="edit-name" data-scope="${scope}" data-id="${st.id}">${esc(st.name)}</span>${fallback ? '<span class="badge">Fallback</span>' : ''}</span>`;
        const cond =
          hideCondition || fallback
            ? ''
            : `<div class="expr">
                <span class="expr-fx">fx</span>
                <input data-act="condition" data-scope="${scope}" data-id="${st.id}" value="${esc(st.condition)}" placeholder="{damageLevel} == 'high'">
              </div>`;
        return `<div class="item${selected}" draggable="true" data-act="select-style" data-scope="${scope}" data-id="${st.id}" data-index="${i}">
          <span class="grip" title="Drag to reorder"></span>
          ${swatch(st.style)}
          <div class="item-body">
            ${nameEl}
          </div>
          <button type="button" class="icon-btn" data-act="delete-style" data-scope="${scope}" data-id="${st.id}" title="Remove" ${list.length < 2 ? 'disabled' : ''}>×</button>
          ${cond}
        </div>`;
      })
      .join('');
    return `<div class="list" data-list="${scope}">${items}</div>
      <div class="list-foot">
        <button type="button" class="btn btn-block" data-act="add-style" data-scope="${scope}">+ Add style</button>
      </div>`;
  }

  function formsCol() {
    const rows = FORMS.map((f) => {
      const selected = f.id === sel.formId ? ' is-selected' : '';
      const n = f.spatialFields.length;
      const hidden = f.showOnMap ? '' : '<span class="badge">off</span>';
      return `<button type="button" class="item${selected}" data-act="select-form" data-id="${f.id}">
        <span class="icon-mini">${iconSvg(FORM_ICON[f.id] || 'pin')}</span>
        <div class="item-body">
          <div class="item-title">${esc(f.name)} ${hidden}</div>
          <div class="item-sub">${n} spatial field${n === 1 ? '' : 's'}</div>
        </div>
      </button>`;
    }).join('');
    return `<section class="col">
      <div class="col-head">
        <div class="col-kicker">Forms</div>
        <div class="col-title">Spatial forms</div>
        <div class="col-sub">Non-spatial forms are excluded</div>
      </div>
      <div class="col-body"><div class="list">${rows}</div></div>
    </section>`;
  }

  function formCol(form) {
    const mode = form.mode;
    const list =
      mode === 'conditional'
        ? renderStyleList(form.styles, sel.formStyleId, {scope: 'form'})
        : `<p class="hint">One shared style for this form. Switch to Conditional to add a first-match hierarchy; the last style is always the fallback.</p>`;
    return `<section class="col${mode === 'conditional' ? ' col-wide' : ''}">
      <div class="col-head">
        <div class="col-kicker">Form</div>
        <div class="col-title">${esc(form.name)}</div>
        <div class="col-sub">${form.spatialFields.map((f) => f.name).join(' · ')}</div>
      </div>
      <div class="col-body">
        <div class="block">
          <div class="row-between">
            <span class="label">Show on map</span>
            <button type="button" class="switch" role="switch" data-act="show-on-map" aria-label="Show on map" aria-checked="${form.showOnMap ? 'true' : 'false'}">
              <span class="track"></span>
            </button>
          </div>
          <p class="hint">Off hides every spatial field on this form.</p>
        </div>
        <div class="block">
          <div class="label" style="margin-bottom:6px">Style mode</div>
          <div class="segmented">
            <button type="button" data-act="form-mode" data-value="simple" class="${mode === 'simple' ? 'is-on' : ''}">Simple</button>
            <button type="button" data-act="form-mode" data-value="conditional" class="${mode === 'conditional' ? 'is-on' : ''}">Conditional</button>
          </div>
        </div>
        ${mode === 'conditional' ? `<div class="block"><div class="row-between"><span class="label">Styles</span><span class="muted">first match wins</span></div></div>${list}` : `<div class="block">${list}</div>`}
      </div>
    </section>`;
  }

  function scopeCol(form, styl) {
    const disabled = !form.showOnMap;
    const fields = form.spatialFields
      .map((f) => {
        const conf = styl.fields[f.id];
        const vis = conf ? conf.visible : true;
        const locked = !styl.perField;
        const selected = !locked && f.id === sel.fieldId ? ' is-selected' : '';
        const dim = !locked && !vis ? ' is-dim' : '';
        const lock = locked ? ' is-locked' : '';
        const n = conf && conf.mode === 'conditional' ? conf.styles.length : 1;
        const sub = locked
          ? `${esc(f.geom)} · shared style`
          : `${esc(f.geom)} · ${conf && conf.mode === 'conditional' ? n + ' styles' : 'one style'}`;
        return `<div class="item${selected}${dim}${lock}">
          <button type="button" class="item-hit" data-act="select-field" data-id="${f.id}" ${locked ? 'disabled' : ''}>
            ${!locked && conf ? swatch(conf.styles[0].style) : swatch(styl.style)}
            <div class="item-body">
              <div class="item-title">${esc(f.name)}</div>
              <div class="item-sub">${sub}</div>
            </div>
          </button>
          <button type="button" class="eye" data-act="toggle-field-vis" data-id="${f.id}" title="${vis ? 'Hide on map' : 'Show on map'}" aria-label="${vis ? 'Hide' : 'Show'} ${esc(f.name)}" ${disabled || locked ? 'disabled' : ''}>${locked || vis ? EYE_ON : EYE_OFF}</button>
        </div>`;
      })
      .join('');
    const overlay = disabled
      ? `<div class="overlay"><span>Form is hidden on the map. Turn on Show on map to edit field visibility and styles.</span></div>`
      : '';
    return `<section class="col">
      <div class="col-head">
        <div class="col-kicker">Style</div>
        <div class="col-title">${esc(styl.name)}</div>
        <div class="col-sub">${styl.perField ? 'Per-field styling' : 'Shared across fields'}</div>
      </div>
      <div class="col-stack">
        <div class="col-body">
          <div class="block">
            <div class="row-between">
              <span class="label">Per-field styling</span>
              <button type="button" class="switch" role="switch" data-act="per-field" aria-label="Per-field styling" aria-checked="${styl.perField ? 'true' : 'false'}" ${disabled ? 'disabled' : ''}>
                <span class="track"></span>
              </button>
            </div>
            <p class="hint">${styl.perField ? 'Each spatial field has its own style (and can have its own conditions).' : 'All spatial fields use this style. Enable to hide a field or style it separately.'}</p>
          </div>
          <div class="list">${fields}</div>
          ${styl.perField ? fieldModeBlock(form, styl) : ''}
        </div>
        ${overlay}
      </div>
    </section>`;
  }

  function fieldModeBlock(form, styl) {
    if (!sel.fieldId) return '';
    const field = form.spatialFields.find((f) => f.id === sel.fieldId);
    const conf = fieldConf(form, styl, sel.fieldId);
    if (!field || !conf) return '';
    const disabled = !form.showOnMap;
    return `<div class="block">
      <div class="label" style="margin-bottom:6px">${esc(field.name)} mode</div>
      <div class="segmented">
        <button type="button" data-act="field-mode" data-value="simple" class="${conf.mode === 'simple' ? 'is-on' : ''}" ${disabled ? 'disabled' : ''}>Simple</button>
        <button type="button" data-act="field-mode" data-value="conditional" class="${conf.mode === 'conditional' ? 'is-on' : ''}" ${disabled ? 'disabled' : ''}>Conditional</button>
      </div>
    </div>`;
  }

  function fieldCol(form, styl, field, conf) {
    const disabled = !form.showOnMap;
    const overlay = disabled
      ? `<div class="overlay"><span>Form is hidden on the map.</span></div>`
      : '';
    const list =
      conf.mode === 'conditional'
        ? renderStyleList(conf.styles, sel.fieldStyleId, {scope: 'field'})
        : `<p class="hint">One style for ${esc(field.name)}. Switch to Conditional for a first-match hierarchy on this field.</p>`;
    return `<section class="col col-wide">
      <div class="col-head">
        <div class="col-kicker">Field styles</div>
        <div class="col-title">${esc(field.name)}</div>
        <div class="col-sub">${esc(field.geom)}${conf.visible ? '' : ' · hidden'} · first match wins</div>
      </div>
      <div class="col-stack">
        <div class="col-body">
          ${list}
        </div>
        ${overlay}
      </div>
    </section>`;
  }

  function channel(key, label, st, controlHtml) {
    const ch = st[key];
    return `<div class="channel" data-channel="${key}">
      <div class="channel-head">
        <span class="channel-title">${label}</span>
        <div class="segmented">
          <button type="button" data-act="chan-mode" data-key="${key}" data-value="fixed" class="${ch.mode === 'fixed' ? 'is-on' : ''}">Fixed</button>
          <button type="button" data-act="chan-mode" data-key="${key}" data-value="expression" class="${ch.mode === 'expression' ? 'is-on' : ''}">Expression</button>
        </div>
      </div>
      ${ch.mode === 'fixed' ? controlHtml : exprBox(key, ch.value)}
    </div>`;
  }

  function exprBox(key, value) {
    const opts = ATTRS.map(
      (a) => `<option value="{${a.id}}">${a.label}</option>`
    ).join('');
    return `<div class="expr-box">
      <textarea data-act="expr-value" data-key="${key}" placeholder="{damageLevel} == 'high' ? '#C0392B' : '#6B8EAD'">${esc(value || '')}</textarea>
      <div class="expr-tools">
        <span class="expr-fx">fx</span>
        <select class="field-insert" data-act="insert-field" data-key="${key}">
          <option value="">Insert field…</option>
          ${opts}
        </select>
      </div>
    </div>`;
  }

  function editorCol(form, target) {
    const st = target.style;
    const disabled = !form.showOnMap;
    const title = target.scope === 'field' ? target.field.name : target.rule.name;
    const sub =
      target.scope === 'field'
        ? `${form.name} · ${target.field.geom}`
        : multiField(form)
          ? 'Applies to all spatial fields'
          : form.spatialFields[0].geom;
    const overlay = disabled
      ? `<div class="overlay"><span>Form is hidden on the map. Turn on Show on map to edit this style.</span></div>`
      : '';

    const iconCells = ICONS.map(([id, name]) => {
      const on = st.icon.value === id ? ' is-on' : '';
      return `<button type="button" class="icon-cell${on}" data-act="icon" data-id="${id}">
        ${iconSvg(id)}<span>${esc(name)}</span>
      </button>`;
    }).join('');

    const missing = st.icon.mode === 'fixed' && st.icon.value && !ICON_IDS.has(st.icon.value);
    const missingCell = missing
      ? `<div class="icon-cell is-missing">${iconSvg('pin')}<span>missing · pin</span></div>`
      : '';

    return `<section class="col col-editor">
      <div class="col-head">
        <div class="col-kicker">Editor</div>
        <div class="col-title">${esc(title)}</div>
        <div class="col-sub">${esc(sub)}</div>
      </div>
      <div class="col-stack">
      <div class="col-body">
        ${channel(
          'icon',
          'Icon',
          st,
          `<div class="icon-grid">${iconCells}${missingCell}</div>`
        )}
        ${channel(
          'fill',
          'Fill',
          st,
          `<div class="color-row">
            <input type="color" data-act="color" data-key="fill" value="${esc(safeHex(st.fill.value))}">
            <input class="hex" data-act="hex" data-key="fill" value="${esc(st.fill.value)}">
          </div>`
        )}
        ${channel(
          'stroke',
          'Stroke',
          st,
          `<div class="color-row">
            <input type="color" data-act="color" data-key="stroke" value="${esc(safeHex(st.stroke.value))}">
            <input class="hex" data-act="hex" data-key="stroke" value="${esc(st.stroke.value)}">
          </div>`
        )}
        ${channel(
          'size',
          'Size',
          st,
          `<div class="slider-row">
            <input type="range" min="1" max="24" data-act="range" data-key="size" value="${Number(st.size.value) || 8}">
            <span class="val" data-val="size">${Number(st.size.value) || 8}</span>
          </div>`
        )}
        ${channel(
          'opacity',
          'Opacity',
          st,
          `<div class="slider-row">
            <input type="range" min="0" max="100" data-act="range" data-key="opacity" value="${Number(st.opacity.value) || 0}">
            <span class="val" data-val="opacity">${Number(st.opacity.value) || 0}%</span>
          </div>`
        )}
      </div>
      ${overlay}
      </div>
    </section>`;
  }

  function safeHex(v) {
    return /^#[0-9a-fA-F]{6}$/.test(v) ? v : '#888888';
  }

  function render() {
    ensureSel();
    renderBreadcrumb();
    const form = currentForm();
    if (!form) {
      finder().innerHTML = formsCol() + `<section class="col"><div class="empty">Select a form</div></section>`;
      bind();
      return;
    }
    const styl = formStyle(form);
    let html = formsCol() + formCol(form);

    if (multiField(form) && styl) {
      html += scopeCol(form, styl);
      if (styl.perField && sel.fieldId) {
        const field = form.spatialFields.find((f) => f.id === sel.fieldId);
        const conf = fieldConf(form, styl, sel.fieldId);
        if (field && conf && conf.mode === 'conditional') {
          html += fieldCol(form, styl, field, conf);
        }
      }
    }

    const target = editorTarget();
    if (target) html += editorCol(form, target);

    finder().innerHTML = html;
    bind();
    requestAnimationFrame(() => {
      const el = finder();
      el.scrollLeft = el.scrollWidth;
    });
  }

  function listForScope(scope) {
    const form = currentForm();
    if (scope === 'form') return form.styles;
    const styl = formStyle(form);
    const conf = fieldConf(form, styl, sel.fieldId);
    return conf ? conf.styles : null;
  }

  function bind() {
    const root = finder();
    root.onclick = onClick;
    root.onchange = onChange;
    root.oninput = onInput;
    root.ondragstart = onDragStart;
    root.ondragover = onDragOver;
    root.ondrop = onDrop;
  }

  function onClick(e) {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    const form = currentForm();

    if (act === 'select-form') {
      sel.formId = btn.dataset.id;
      sel.formStyleId = sel.fieldId = sel.fieldStyleId = null;
      editingName = null;
      render();
      return;
    }
    if (act === 'select-style') {
      if (e.target.closest('input,button.icon-btn,[data-act="edit-name"]')) return;
      if (btn.dataset.scope === 'form') {
        sel.formStyleId = btn.dataset.id;
        sel.fieldId = sel.fieldStyleId = null;
      } else {
        sel.fieldStyleId = btn.dataset.id;
      }
      editingName = null;
      render();
      return;
    }
    if (act === 'select-field') {
      if (e.target.closest('[data-act="toggle-field-vis"]')) return;
      sel.fieldId = btn.dataset.id;
      sel.fieldStyleId = null;
      editingName = null;
      render();
      return;
    }
    if (act === 'show-on-map') {
      form.showOnMap = !form.showOnMap;
      render();
      return;
    }
    if (act === 'per-field') {
      setPerField(form, formStyle(form), !formStyle(form).perField);
      return;
    }
    if (act === 'form-mode') {
      setFormMode(form, btn.dataset.value);
      return;
    }
    if (act === 'field-mode') {
      const conf = fieldConf(form, formStyle(form), sel.fieldId);
      if (conf) setFieldMode(conf, btn.dataset.value);
      return;
    }
    if (act === 'add-style') {
      const list = listForScope(btn.dataset.scope);
      if (!list) return;
      const id = addStyle(
        list,
        btn.dataset.scope === 'form' ? sel.formStyleId : sel.fieldStyleId
      );
      if (btn.dataset.scope === 'form') sel.formStyleId = id;
      else sel.fieldStyleId = id;
      render();
      return;
    }
    if (act === 'delete-style') {
      e.stopPropagation();
      const list = listForScope(btn.dataset.scope);
      if (!list) return;
      const next = removeStyle(list, btn.dataset.id);
      if (btn.dataset.scope === 'form') sel.formStyleId = next;
      else sel.fieldStyleId = next;
      render();
      return;
    }
    if (act === 'edit-name') {
      e.stopPropagation();
      editingName = {scope: btn.dataset.scope, id: btn.dataset.id};
      render();
      const input = finder().querySelector('.name-input');
      if (input) {
        input.focus();
        input.select();
        input.addEventListener('blur', () => {
          commitName(input);
        });
        input.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') input.blur();
          if (ev.key === 'Escape') {
            editingName = null;
            render();
          }
        });
      }
      return;
    }
    if (act === 'icon') {
      const target = editorTarget();
      if (target) {
        target.style.icon.value = btn.dataset.id;
        render();
      }
      return;
    }
    if (act === 'chan-mode') {
      const target = editorTarget();
      if (!target) return;
      const ch = target.style[btn.dataset.key];
      ch.mode = btn.dataset.value;
      if (ch.mode === 'expression' && (ch.value === undefined || typeof ch.value === 'number' || /^#/.test(String(ch.value)) || ICON_IDS.has(String(ch.value)))) {
        ch.value = sampleExpr(btn.dataset.key);
      }
      render();
      return;
    }
    if (act === 'toggle-field-vis') {
      e.stopPropagation();
      const styl = formStyle(form);
      const conf = styl && styl.fields[btn.dataset.id];
      if (conf) {
        conf.visible = !conf.visible;
        render();
      }
    }
  }

  function sampleExpr(key) {
    if (key === 'fill' || key === 'stroke') {
      return "{damageLevel} == 'high' ? '#C0392B' : '#6B8EAD'";
    }
    if (key === 'size') return '4 + {severity} / 10';
    if (key === 'opacity') return '{severity}';
    if (key === 'icon') return "{damageLevel} == 'high' ? 'warning' : 'pin'";
    return '';
  }

  function commitName(input) {
    const list = listForScope(input.dataset.scope);
    const row = list && list.find((s) => s.id === input.dataset.id);
    if (row) row.name = input.value.trim() || row.name;
    editingName = null;
    render();
  }

  function onChange(e) {
    const el = e.target;
    const act = el.dataset.act;
    const form = currentForm();
    if (!act || !form) return;

    if (act === 'insert-field' && el.value) {
      const target = editorTarget();
      if (!target) return;
      const ch = target.style[el.dataset.key];
      ch.value = (ch.value || '') + el.value;
      el.value = '';
      render();
    }
  }

  function onInput(e) {
    const el = e.target;
    const act = el.dataset.act;
    if (!act) return;
    const form = currentForm();

    if (act === 'condition') {
      const list = listForScope(el.dataset.scope);
      const row = list && list.find((s) => s.id === el.dataset.id);
      if (row) row.condition = el.value;
      return;
    }
    if (act === 'expr-value') {
      const target = editorTarget();
      if (target) target.style[el.dataset.key].value = el.value;
      return;
    }
    if (act === 'hex' || act === 'color') {
      const target = editorTarget();
      if (!target) return;
      target.style[el.dataset.key].value = el.value;
      if (act === 'color') {
        const hex = el.parentElement.querySelector('.hex');
        if (hex) hex.value = el.value;
      }
      if (act === 'hex' && /^#[0-9a-fA-F]{6}$/.test(el.value)) {
        const color = el.parentElement.querySelector('input[type="color"]');
        if (color) color.value = el.value;
      }
      return;
    }
    if (act === 'range') {
      const target = editorTarget();
      if (!target) return;
      const n = Number(el.value);
      target.style[el.dataset.key].value = n;
      const label = finder().querySelector(`[data-val="${el.dataset.key}"]`);
      if (label) {
        label.textContent = el.dataset.key === 'opacity' ? `${n}%` : String(n);
      }
    }
  }

  let drag = null;

  function onDragStart(e) {
    const item = e.target.closest('.item[draggable="true"]');
    if (!item) return;
    drag = {
      scope: item.dataset.scope,
      index: Number(item.dataset.index),
    };
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', item.dataset.id);
  }

  function onDragOver(e) {
    if (!drag) return;
    const item = e.target.closest('.item[draggable="true"]');
    if (!item || item.dataset.scope !== drag.scope) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }

  function onDrop(e) {
    const item = e.target.closest('.item[draggable="true"]');
    if (!drag || !item || item.dataset.scope !== drag.scope) {
      drag = null;
      return;
    }
    e.preventDefault();
    const list = listForScope(drag.scope);
    moveStyle(list, drag.index, Number(item.dataset.index));
    drag = null;
    render();
  }

  $('modal').addEventListener('click', (e) => {
    const which = e.target.dataset.modal;
    if (which === 'cancel' || e.target.id === 'modal') {
      closeModal();
      return;
    }
    if (which === 'ok' && pendingConfirm) {
      const fn = pendingConfirm;
      closeModal();
      fn();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('modal').hidden) closeModal();
  });

  render();
})();
