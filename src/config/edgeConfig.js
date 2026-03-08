/**
 * Centralized edge configuration for the workflow editor.
 * Avoids hardcoded values across components.
 */

export const EDGE_TYPES = {
  SMOOTH: 'smoothDeletable',
  SMART: 'smartDeletable',
};

export const EDGE_STYLE = {
  strokeWidth: 2.5,
  strokeWidthHover: 3.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  strokeColor: '#94a3b8',
  strokeColorHover: '#cbd5e1',
  strokeColorDark: '#94a3b8',
  strokeColorHoverDark: '#e2e8f0',
  borderRadius: 12,
  hitArea: 48,
  interactionWidth: 28,
};

export const SMART_EDGE_OPTIONS = {
  nodePadding: 32,
  gridRatio: 6,
};

export const HANDLE_CONFIG = {
  size: 14,
  sizeHover: 18,
  hitArea: 24,
  magneticRadius: 48,
  borderWidth: 2,
};

export const CONNECTION_LINE_STYLE = {
  stroke: '#3b82f6',
  strokeWidth: 2.5,
  strokeDasharray: '5 5',
};
