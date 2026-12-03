/* ECON Playful Studio — Stylesheet */
:root {
  --econ-primary: #004BC3;
  --econ-on-primary: #FFFFFF;
  --econ-primary-container: #1D63ED;
  --econ-secondary-container: #A8BCFD;
  --econ-on-secondary-container: #364A83;
  --econ-surface: #FAF8FF;
  --econ-surface-lowest: #FFFFFF;
  --econ-surface-low: #F2F3FF;
  --econ-surface-container: #EDEDF9;
  --econ-on-surface: #191B23;
  --econ-on-surface-variant: #424655;
  --econ-outline-variant: #C3C6D7;
  --econ-error: #BA1A1A;
  --econ-success: #15803D;

  --econ-radius-sm: 8px;
  --econ-radius-md: 16px;
  --econ-radius-lg: 20px;
  --econ-radius-xl: 28px;
  --econ-radius-full: 9999px;
}

body {
  background-color: var(--econ-surface);
  color: var(--econ-on-surface);
  font-family: "Capriola", sans-serif;
  -webkit-font-smoothing: antialiased;
}

.material-symbols-outlined {
  display: inline-block;
  width: 1em;
  height: 1em;
  line-height: 1 !important;
  box-sizing: content-box;
  overflow: hidden;
  white-space: nowrap;
  direction: ltr;
  vertical-align: middle;
}

#drawCanvas {
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  cursor: crosshair;
}

dialog::backdrop {
  background-color: rgba(0, 0, 0, 0.5);
}
