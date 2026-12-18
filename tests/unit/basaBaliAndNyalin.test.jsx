// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CakepanView from '../../src/views/CakepanView';
import HomeView from '../../src/views/HomeView';
import dataset from '../../src/data/aksara_dataset.json';
import { getDefaultState } from '../../src/utils/storage';
import { sound } from '../../src/utils/audio';

describe('Basa Bali Syllabus & Nyalin Aksara Integration', () => {
  const defaultProps = {
    dataset,
    userData: getDefaultState(),
    mascotReaction: null,
    onMascotInterject: vi.fn(),
    activeCategory: 'all',
    onSelectAksaraDetail: vi.fn(),
    onPracticeDraw: vi.fn(),
    onOpenBeginnerGuide: vi.fn(),
    onOpenMascotSelector: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('switches between Aksara & Angka, Basa Bali (4 Unit), and Nyalin Aksara modes in CakepanView', () => {
    render(<CakepanView {...defaultProps} />);

    expect(screen.getByTestId('aksara-cards-grid')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('cakepan-mode-basa'));
    expect(screen.getByTestId('basa-bali-syllabus')).toBeInTheDocument();
    expect(screen.getByTestId('syllabus-card-panyapa_om_swastyastu')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('cakepan-mode-nyalin'));
    expect(screen.getByTestId('nyalin-aksara-studio')).toBeInTheDocument();
    expect(screen.getByTestId('nyalin-glyph-output')).toBeInTheDocument();
  });

  it('respects activeCategory="basa" and activeCategory="nyalin" props directly', () => {
    const { rerender } = render(<CakepanView {...defaultProps} activeCategory="basa" />);
    expect(screen.getByTestId('basa-bali-syllabus')).toBeInTheDocument();

    rerender(<CakepanView {...defaultProps} activeCategory="nyalin" />);
    expect(screen.getByTestId('nyalin-aksara-studio')).toBeInTheDocument();
  });

  it('renders all 4 units of learning_syllabus.json including Unit 3 subtabs and Unit 4 Sor Singgih + Syntax', () => {
    render(<CakepanView {...defaultProps} activeCategory="basa" />);

    // Unit 1
    expect(screen.getByTestId('syllabus-unit-banner')).toHaveTextContent('Panyapa miwah Tata Krama');
    expect(screen.getByTestId('syllabus-card-panyapa_matur_suksma')).toHaveTextContent('Matur Suksma');

    // Unit 2
    fireEvent.click(screen.getByTestId('syllabus-unit-unit_2'));
    expect(screen.getByTestId('syllabus-unit-banner')).toHaveTextContent('Parikrama Kulawarga miwah Angga Sarira');
    expect(screen.getByTestId('syllabus-card-fam_bapa')).toHaveTextContent('Bapa / Ajik');

    // Unit 3 (verbs, places, numerals)
    fireEvent.click(screen.getByTestId('syllabus-unit-unit_3'));
    expect(screen.getByTestId('unit3-verbs-list')).toHaveTextContent('Marayunan');
    expect(screen.getByTestId('unit3-verbs-list')).toHaveTextContent('Neda / Ngajeng');
    expect(screen.getByText('Pules').closest('.verb-level-card')).toHaveTextContent('Kasar');
    expect(screen.getByText('Makolem').closest('.verb-level-card')).toHaveTextContent('ᬫᬓᭀᬮᭂᬫ᭄');
    fireEvent.click(screen.getByTestId('unit3-tab-places'));
    expect(screen.getByTestId('unit3-places-list')).toHaveTextContent('Umah / Puri');
    fireEvent.click(screen.getByTestId('unit3-tab-numerals'));
    expect(screen.getByTestId('unit3-numerals-list')).toHaveTextContent('Selaé');
    expect(screen.getByTestId('unit3-numerals-list')).toHaveTextContent('᭞᭒᭕᭞');

    // Unit 4 (Sor Singgih + Syntax breakdown)
    fireEvent.click(screen.getByTestId('syllabus-unit-unit_4'));
    expect(screen.getByTestId('unit4-levels-list')).toHaveTextContent('Basa Alus Singgih');
    expect(screen.getByTestId('unit4-levels-list')).toHaveTextContent('Basa Alus Sor');
    expect(screen.getByTestId('unit4-levels-list')).toHaveTextContent('Neda / Ngajeng');
    expect(screen.getByTestId('unit4-levels-list')).not.toHaveTextContent('Pules');
    expect(screen.getByTestId('unit4-syntax-section')).toHaveTextContent('Conto Pola Lengkara Basa Bali');
    expect(screen.getByTestId('unit4-syntax-section')).toHaveTextContent('Jejer');
  });

  it('filters syllabus items and displays empty state when no results match', () => {
    render(<CakepanView {...defaultProps} activeCategory="basa" />);

    const searchInput = screen.getByTestId('input-search-syllabus');
    fireEvent.change(searchInput, { target: { value: 'Suksma' } });
    expect(screen.getByTestId('syllabus-card-panyapa_matur_suksma')).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'xyz_tidak_ada_123' } });
    expect(screen.getByTestId('syllabus-no-results')).toBeInTheDocument();
  });

  it('transliterates Latin text to Aksara Bali live, breaks down tokens, and triggers onPracticeDraw', () => {
    render(<CakepanView {...defaultProps} activeCategory="nyalin" />);

    const input = screen.getByTestId('input-latin-nyalin');
    fireEvent.change(input, { target: { value: 'Bapa 25' } });

    expect(screen.getByTestId('nyalin-glyph-output')).toHaveTextContent('ᬩᬧ ᭞᭒᭕᭞');
    expect(screen.getByTestId('nyalin-validation-banner')).toHaveClass('valid');
    expect(screen.getByTestId('nyalin-breakdown')).toHaveTextContent('Aksara Wreastra');
    expect(screen.getByTestId('nyalin-breakdown')).toHaveTextContent('Angka Bali');

    fireEvent.click(screen.getByTestId('btn-nyalin-draw'));
    expect(defaultProps.onPracticeDraw).toHaveBeenCalledTimes(1);
    expect(defaultProps.onPracticeDraw.mock.calls[0][0].id).toBe('ba');
  });

  it('handles empty state and validates Tengenan Sigug & bare Angka Bali errors in orthography checker', () => {
    render(<CakepanView {...defaultProps} activeCategory="nyalin" />);

    fireEvent.click(screen.getByTestId('btn-clear-latin'));
    expect(screen.getByTestId('nyalin-empty-state')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('nyalin-tab-validate'));
    const baliInput = screen.getByTestId('input-bali-validate');

    fireEvent.change(baliInput, { target: { value: 'ᬲᬗ᭄' } });
    expect(screen.getByTestId('direct-validation-banner')).toHaveClass('invalid');
    expect(screen.getByTestId('direct-validation-banner')).toHaveTextContent('Tengenan Sigug');

    fireEvent.change(baliInput, { target: { value: 'ᬩᬧ ᭑᭐' } });
    expect(screen.getByTestId('direct-validation-banner')).toHaveClass('invalid');
    expect(screen.getByTestId('direct-validation-banner')).toHaveTextContent('Carik Siki');

    fireEvent.change(baliInput, { target: { value: '᭞᭑᭐᭞' } });
    expect(screen.getByTestId('direct-validation-banner')).toHaveClass('valid');
  });

  it('renders quick links in HomeView for Basa Bali Dasar and Nyalin Aksara', () => {
    const onNavigateTab = vi.fn();
    render(
      <HomeView
        userData={getDefaultState()}
        dataset={dataset}
        mascotReaction={null}
        onMascotInterject={vi.fn()}
        onNavigateTab={onNavigateTab}
        onSelectAksaraDetail={vi.fn()}
        onClaimQuest={vi.fn()}
        onOpenNotificationModal={vi.fn()}
        onOpenMascotSelector={vi.fn()}
      />
    );

    fireEvent.click(screen.getByTestId('btn-goto-basa-bali'));
    expect(onNavigateTab).toHaveBeenCalledWith('learn', 'basa');

    fireEvent.click(screen.getByTestId('btn-goto-nyalin-aksara'));
    expect(onNavigateTab).toHaveBeenCalledWith('learn', 'nyalin');
  });

  it('contains zero em dashes or en dashes across BasaBaliSyllabus and NyalinAksaraStudio (antislop R-02)', () => {
    const { container, rerender } = render(<CakepanView {...defaultProps} activeCategory="basa" />);
    expect(container.textContent).not.toMatch(/[\u2014\u2013]/);

    rerender(<CakepanView {...defaultProps} activeCategory="nyalin" />);
    expect(container.textContent).not.toMatch(/[\u2014\u2013]/);
  });
});


describe('Audio pelajaran Basa Bali', () => {
  it.each([
    { voices: [{ lang: 'id-ID' }, { lang: 'ban-ID' }], expected: 'ban-ID' },
    { voices: [{ lang: 'en-US' }, { lang: 'id-ID' }], expected: 'id-ID' },
    { voices: [], expected: 'id-ID' }
  ])('chooses language $expected for voices $voices', ({ voices, expected }) => {
    const speak = vi.fn();
    vi.stubGlobal('speechSynthesis', { cancel: vi.fn(), getVoices: () => voices, speak });
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      constructor(text) { this.text = text; }
    });
    try {
      sound.speakAksara('Titiang jagi budal.');
      expect(speak).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ lang: expected, text: 'Titiang jagi budal.' }));
      expect(speak.mock.calls[0][0].voice).toBe(voices.find(voice => voice.lang === expected));
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
