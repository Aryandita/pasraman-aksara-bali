// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import DesktopSidebar from '../../src/components/DesktopSidebar';
import BottomNav from '../../src/components/BottomNav';
import fs from 'fs';
import path from 'path';

describe('Adaptive Layout: DesktopSidebar Component', () => {
  const defaultProps = {
    activeTab: 'home',
    onSelectTab: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the 260px desktop sidebar container with data-testid="desktop-sidebar"', () => {
    render(<DesktopSidebar {...defaultProps} />);
    const sidebar = screen.getByTestId('desktop-sidebar');
    expect(sidebar).toBeInTheDocument();
    expect(sidebar).toHaveClass('desktop-sidebar');
  });

  it('renders all 5 core pasraman navigation tabs', () => {
    render(<DesktopSidebar {...defaultProps} />);
    expect(screen.getByTestId('sidebar-nav-home')).toHaveTextContent('Bale Utama');
    expect(screen.getByTestId('sidebar-nav-learn')).toHaveTextContent('Cakepan');
    expect(screen.getByTestId('sidebar-nav-draw')).toHaveTextContent('Nyurat');
    expect(screen.getByTestId('sidebar-nav-quiz')).toHaveTextContent('Pasanggihan');
    expect(screen.getByTestId('sidebar-nav-profile')).toHaveTextContent('Angga');
  });

  it('indicates the active tab correctly with active class and aria-selected', () => {
    render(<DesktopSidebar {...defaultProps} activeTab="learn" />);
    const learnBtn = screen.getByTestId('sidebar-nav-learn');
    expect(learnBtn).toHaveClass('active');
    expect(learnBtn).toHaveAttribute('aria-selected', 'true');

    const homeBtn = screen.getByTestId('sidebar-nav-home');
    expect(homeBtn).not.toHaveClass('active');
    expect(homeBtn).toHaveAttribute('aria-selected', 'false');
  });

  it('invokes onSelectTab with correct tabId on click', () => {
    render(<DesktopSidebar {...defaultProps} />);
    fireEvent.click(screen.getByTestId('sidebar-nav-draw'));
    expect(defaultProps.onSelectTab).toHaveBeenCalledWith('draw');
  });

  it('contains zero em dashes in any rendered text or descriptions', () => {
    const { container } = render(<DesktopSidebar {...defaultProps} />);
    expect(container.textContent).not.toMatch(/[\u2014\u2013]/);
  });
});

describe('Adaptive Layout: BottomNav Component', () => {
  const defaultProps = {
    activeTab: 'home',
    onSelectTab: vi.fn()
  };

  it('renders bottom nav with data-testid="bottom-nav" and role="navigation"', () => {
    render(<BottomNav {...defaultProps} />);
    const nav = screen.getByTestId('bottom-nav');
    expect(nav).toBeInTheDocument();
    expect(nav).toHaveClass('bottom-nav');
  });

  it('indicates active tab on mobile tabs', () => {
    render(<BottomNav {...defaultProps} activeTab="quiz" />);
    const quizTab = screen.getByTestId('nav-tab-quiz');
    expect(quizTab).toHaveClass('active');
    expect(quizTab).toHaveAttribute('aria-selected', 'true');
  });

  it('invokes onSelectTab when a tab is tapped', () => {
    render(<BottomNav {...defaultProps} />);
    fireEvent.click(screen.getByTestId('nav-tab-profile'));
    expect(defaultProps.onSelectTab).toHaveBeenCalledWith('profile');
  });

  it('contains zero em dashes in bottom nav labels', () => {
    const { container } = render(<BottomNav {...defaultProps} />);
    expect(container.textContent).not.toMatch(/[\u2014\u2013]/);
  });
});

describe('Adaptive Layout: Responsive CSS Rules Inspection', () => {
  it('defines desktop sidebar width at 260px and media query rules', () => {
    const cssPath = path.resolve(process.cwd(), 'src/App.css');
    const cssContent = fs.readFileSync(cssPath, 'utf-8');

    expect(cssContent).toContain('.desktop-sidebar');
    expect(cssContent).toContain('width: 260px');
    expect(cssContent).toContain('@media (min-width: 768px)');
    expect(cssContent).toContain('.bottom-nav');
    expect(cssContent).toContain('display: none !important');
  });

  it('defines responsive multi-column grid for .aksara-cards-grid', () => {
    const cssPath = path.resolve(process.cwd(), 'src/App.css');
    const cssContent = fs.readFileSync(cssPath, 'utf-8');

    expect(cssContent).toContain('.aksara-cards-grid');
    expect(cssContent).toMatch(/grid-template-columns: repeat\((auto-fill|4|3)/);
  });

  it('defines #root max-width unlock at min-width: 768px in index.css', () => {
    const indexCssPath = path.resolve(process.cwd(), 'src/index.css');
    const indexCssContent = fs.readFileSync(indexCssPath, 'utf-8');

    expect(indexCssContent).toContain('@media (min-width: 768px)');
    expect(indexCssContent).toContain('max-width: 100%');
  });
});
