// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import DrawView from '../../src/views/DrawView';
import dataset from '../../src/data/aksara_dataset.json';
import fs from 'fs';
import path from 'path';

// Mock Canvas 2D Context for jsdom
class MockCanvasRenderingContext2D {
  constructor(canvas) {
    this.canvas = canvas;
    this.strokeStyle = '#000000';
    this.lineWidth = 1;
    this.lineCap = 'butt';
    this.lineJoin = 'miter';
    this.font = '10px sans-serif';
    this.textAlign = 'start';
    this.textBaseline = 'alphabetic';
    this.transforms = [];
    this.operations = [];
  }

  save() {
    this.operations.push('save');
  }

  restore() {
    this.operations.push('restore');
  }

  beginPath() {
    this.operations.push('beginPath');
  }

  moveTo(x, y) {
    this.operations.push({ op: 'moveTo', x, y });
  }

  lineTo(x, y) {
    this.operations.push({ op: 'lineTo', x, y });
  }

  stroke() {
    this.operations.push('stroke');
  }

  clearRect(x, y, w, h) {
    this.operations.push({ op: 'clearRect', x, y, w, h });
  }

  setTransform(a, b, c, d, e, f) {
    this.transforms.push({ a, b, c, d, e, f });
  }

  strokeText(text, x, y) {
    this.operations.push({ op: 'strokeText', text, x, y });
  }

  fillText(text, x, y) {
    this.operations.push({ op: 'fillText', text, x, y });
  }

  getImageData(x, y, w, h) {
    const length = Math.max(1, Math.round(w * h * 4));
    const data = new Uint8ClampedArray(length);
    for (let i = 3; i < Math.min(length, 2000); i += 4) {
      data[i] = 100;
    }
    return { data, width: w, height: h };
  }
}

describe('Studio Nyurat: Pointer Events & CSS touch-action', () => {
  let originalGetContext;
  let mockContext;

  beforeEach(() => {
    mockContext = null;
    originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (contextType) {
      if (contextType === '2d') {
        if (!mockContext) {
          mockContext = new MockCanvasRenderingContext2D(this);
        }
        return mockContext;
      }
      return null;
    };

    HTMLElement.prototype.setPointerCapture = vi.fn();
    HTMLElement.prototype.releasePointerCapture = vi.fn();

    HTMLElement.prototype.getBoundingClientRect = function () {
      return {
        left: 50,
        top: 100,
        right: 450,
        bottom: 420,
        width: 400,
        height: 320,
        x: 50,
        y: 100
      };
    };
  });

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    vi.restoreAllMocks();
  });

  it('renders canvas with cursor-pengrupak and touch-action: none', () => {
    render(
      React.createElement(DrawView, {
        dataset,
        userData: { selectedMascot: 'bagus' },
        onCompleteDrawing: vi.fn()
      })
    );

    const canvas = document.querySelector('canvas.interactive-canvas');
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveClass('cursor-pengrupak');
    expect(canvas.style.touchAction).toBe('none');
  });

  it('handles unified Pointer Events (pointerdown, pointermove, pointerup) and captures pointer', () => {
    render(
      React.createElement(DrawView, {
        dataset,
        userData: { selectedMascot: 'bagus' },
        onCompleteDrawing: vi.fn()
      })
    );

    const canvas = document.querySelector('canvas.interactive-canvas');

    act(() => {
      fireEvent.pointerDown(canvas, {
        pointerId: 1,
        clientX: 100,
        clientY: 150,
        buttons: 1
      });
    });

    expect(canvas.setPointerCapture).toHaveBeenCalledWith(1);

    act(() => {
      fireEvent.pointerMove(canvas, {
        pointerId: 1,
        clientX: 110,
        clientY: 160,
        buttons: 1
      });
    });

    act(() => {
      fireEvent.pointerUp(canvas, {
        pointerId: 1,
        clientX: 120,
        clientY: 170
      });
    });

    expect(canvas.releasePointerCapture).toHaveBeenCalledWith(1);
    expect(screen.getByText(/Goresan:/)).toHaveTextContent('1 / 1');
  });
});

describe('Studio Nyurat: Multi-Level Stroke Undo Stack & Shortcuts', () => {
  let originalGetContext;
  let mockContext;

  beforeEach(() => {
    mockContext = null;
    originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (contextType) {
      if (contextType === '2d') {
        if (!mockContext) {
          mockContext = new MockCanvasRenderingContext2D(this);
        }
        return mockContext;
      }
      return null;
    };

    HTMLElement.prototype.setPointerCapture = vi.fn();
    HTMLElement.prototype.releasePointerCapture = vi.fn();
  });

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    vi.restoreAllMocks();
  });

  it('disables undo button initially, and enables it after a stroke', () => {
    render(
      React.createElement(DrawView, {
        dataset,
        userData: { selectedMascot: 'bagus' },
        onCompleteDrawing: vi.fn()
      })
    );

    const undoBtn = screen.getByTestId('btn-undo');
    expect(undoBtn).toBeDisabled();

    const canvas = document.querySelector('canvas.interactive-canvas');

    act(() => {
      fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 100, clientY: 150 });
      fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 110, clientY: 160 });
      fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 120, clientY: 170 });
    });

    expect(undoBtn).not.toBeDisabled();
  });

  it('removes top stroke and updates stroke count when clicking undo button', () => {
    render(
      React.createElement(DrawView, {
        dataset,
        userData: { selectedMascot: 'bagus' },
        onCompleteDrawing: vi.fn()
      })
    );

    const canvas = document.querySelector('canvas.interactive-canvas');
    const undoBtn = screen.getByTestId('btn-undo');

    act(() => {
      fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 100, clientY: 150 });
      fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 120, clientY: 170 });
    });

    expect(screen.getByText(/Goresan:/)).toHaveTextContent('1 / 1');

    act(() => {
      fireEvent.click(undoBtn);
    });

    expect(screen.getByText(/Goresan:/)).toHaveTextContent('0 / 1');
    expect(undoBtn).toBeDisabled();
  });

  it('triggers stroke undo on global Ctrl+Z and Cmd+Z keyboard shortcut', () => {
    render(
      React.createElement(DrawView, {
        dataset,
        userData: { selectedMascot: 'bagus' },
        onCompleteDrawing: vi.fn()
      })
    );

    const canvas = document.querySelector('canvas.interactive-canvas');
    const undoBtn = screen.getByTestId('btn-undo');

    act(() => {
      fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 100, clientY: 150 });
      fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 120, clientY: 170 });
    });

    expect(undoBtn).not.toBeDisabled();

    act(() => {
      fireEvent.keyDown(window, { key: 'z', ctrlKey: true });
    });

    expect(undoBtn).toBeDisabled();
    expect(screen.getByText(/Goresan:/)).toHaveTextContent('0 / 1');
  });

  it('guards against undo shortcut when active element is an input or textarea', () => {
    render(
      React.createElement('div', null,
        React.createElement('input', { 'data-testid': 'test-input', type: 'text' }),
        React.createElement(DrawView, {
          dataset,
          userData: { selectedMascot: 'bagus' },
          onCompleteDrawing: vi.fn()
        })
      )
    );

    const canvas = document.querySelector('canvas.interactive-canvas');
    const undoBtn = screen.getByTestId('btn-undo');
    const input = screen.getByTestId('test-input');

    act(() => {
      fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 100, clientY: 150 });
      fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 120, clientY: 170 });
    });

    expect(undoBtn).not.toBeDisabled();

    act(() => {
      input.focus();
      fireEvent.keyDown(input, { key: 'z', ctrlKey: true });
    });

    expect(undoBtn).not.toBeDisabled();
    expect(screen.getByText(/Goresan:/)).toHaveTextContent('1 / 1');
  });

  it('clears all strokes and resets count when clicking clear canvas button', () => {
    render(
      React.createElement(DrawView, {
        dataset,
        userData: { selectedMascot: 'bagus' },
        onCompleteDrawing: vi.fn()
      })
    );

    const canvas = document.querySelector('canvas.interactive-canvas');
    const undoBtn = screen.getByTestId('btn-undo');
    const clearBtn = screen.getByTestId('btn-clear-canvas');

    act(() => {
      fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 100, clientY: 150 });
      fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 120, clientY: 170 });
    });

    expect(undoBtn).not.toBeDisabled();

    act(() => {
      fireEvent.click(clearBtn);
    });

    expect(undoBtn).toBeDisabled();
    expect(screen.getByText(/Goresan:/)).toHaveTextContent('0 / 1');
  });
});

describe('Studio Nyurat: High-DPI Canvas Backing Store Scaling', () => {
  let originalGetContext;
  let mockContext;
  let originalDpr;

  beforeEach(() => {
    mockContext = null;
    originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (contextType) {
      if (contextType === '2d') {
        if (!mockContext) {
          mockContext = new MockCanvasRenderingContext2D(this);
        }
        return mockContext;
      }
      return null;
    };

    HTMLElement.prototype.getBoundingClientRect = function () {
      return {
        left: 0,
        top: 0,
        right: 400,
        bottom: 300,
        width: 400,
        height: 300,
        x: 0,
        y: 0
      };
    };

    originalDpr = window.devicePixelRatio;
    vi.stubGlobal('devicePixelRatio', 2);
  });

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    vi.stubGlobal('devicePixelRatio', originalDpr);
    vi.restoreAllMocks();
  });

  it('scales canvas bitmap buffer by devicePixelRatio and applies context transform', () => {
    render(
      React.createElement(DrawView, {
        dataset,
        userData: { selectedMascot: 'bagus' },
        onCompleteDrawing: vi.fn()
      })
    );

    const canvas = document.querySelector('canvas.interactive-canvas');
    expect(canvas).toBeInTheDocument();
    expect(canvas.width).toBe(800);
    expect(canvas.height).toBe(600);
    expect(canvas.style.width).toBe('400px');
    expect(canvas.style.height).toBe('300px');

    expect(mockContext.transforms).toContainEqual({
      a: 2,
      b: 0,
      c: 0,
      d: 2,
      e: 0,
      f: 0
    });
  });
});

describe('Studio Nyurat: Authentic Triple Lontar Guide Lines & Tracing', () => {
  let originalGetContext;
  let mockContext;

  beforeEach(() => {
    mockContext = null;
    originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (contextType) {
      if (contextType === '2d') {
        if (!mockContext) {
          mockContext = new MockCanvasRenderingContext2D(this);
        }
        return mockContext;
      }
      return null;
    };
  });

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    vi.restoreAllMocks();
  });

  it('renders triple lontar guide lines (Ulun at 22%, Awak at 52%, Bitis at 80%)', () => {
    render(
      React.createElement(DrawView, {
        dataset,
        userData: { selectedMascot: 'bagus' },
        onCompleteDrawing: vi.fn()
      })
    );

    const overlay = screen.getByTestId('canvas-guides-overlay');
    expect(overlay).toBeInTheDocument();

    const ulun = screen.getByTestId('ulun-line');
    const awak = screen.getByTestId('awak-line');
    const bitis = screen.getByTestId('bitis-line');

    expect(ulun).toHaveTextContent('Ulun (22%)');
    expect(awak).toHaveTextContent('Awak (52%)');
    expect(bitis).toHaveTextContent('Bitis (80%)');
  });

  it('renders ghost font tracing watermark template with current aksara unicode', () => {
    render(
      React.createElement(DrawView, {
        dataset,
        preselectedAksara: { id: 'na', unicode: 'ᬦ', nama: 'Na' },
        userData: { selectedMascot: 'bagus' },
        onCompleteDrawing: vi.fn()
      })
    );

    const watermark = document.querySelector('.watermark-glyph');
    expect(watermark).toBeInTheDocument();
    expect(watermark).toHaveTextContent('ᬦ');
  });

  it('toggles guides overlay visibility when clicking guide toggle button', () => {
    render(
      React.createElement(DrawView, {
        dataset,
        userData: { selectedMascot: 'bagus' },
        onCompleteDrawing: vi.fn()
      })
    );

    expect(screen.getByTestId('canvas-guides-overlay')).toBeInTheDocument();

    const toggleBtn = screen.getByTestId('btn-toggle-guide');

    act(() => {
      fireEvent.click(toggleBtn);
    });

    expect(screen.queryByTestId('canvas-guides-overlay')).not.toBeInTheDocument();

    act(() => {
      fireEvent.click(toggleBtn);
    });

    expect(screen.getByTestId('canvas-guides-overlay')).toBeInTheDocument();
  });
});

describe('Studio Nyurat: Antislop & Lontar Bali Theme Compliance', () => {
  it('contains zero em dashes (— or –) in DrawView.jsx source code', () => {
    const drawViewPath = path.resolve(process.cwd(), 'src/views/DrawView.jsx');
    const drawViewContent = fs.readFileSync(drawViewPath, 'utf-8');

    expect(drawViewContent).not.toMatch(/[\u2014\u2013]/);
  });

  it('defines authentic Lontar Bali theme tokens in index.css', () => {
    const indexCssPath = path.resolve(process.cwd(), 'src/index.css');
    const indexCssContent = fs.readFileSync(indexCssPath, 'utf-8');

    expect(indexCssContent).toContain('#F5EEDB');
    expect(indexCssContent).toContain('#1E1711');
    expect(indexCssContent).toContain('#8C7A5B');
    expect(indexCssContent).toContain('#A8432A');
  });

  it('provides the authentic pengrupak stylus cursor SVG asset', () => {
    const svgPath = path.resolve(process.cwd(), 'src/assets/pengrupak-cursor.svg');
    expect(fs.existsSync(svgPath)).toBe(true);

    const svgContent = fs.readFileSync(svgPath, 'utf-8');
    expect(svgContent).toContain('<svg');
    expect(svgContent).toContain('bladeGrad');
  });
});
