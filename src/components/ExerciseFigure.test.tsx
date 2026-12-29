import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ExerciseFigure } from './ExerciseFigure';
import { EXERCISES } from '../data/exercises';
import { BuilderIcon } from './BuilderIcons';

describe('exercise-specific illustrations', () => {
  it.each([
    ['burpees-classic', 'hf-jack-body'],
    ['skater-hops', 'hf-jack-body'],
    ['wall-angel-isometric', 'hf-pull-torso-breath', 'wall'],
    ['bottles-lateral-raises', 'hf-push-body', 'bottle'],
    ['pike-pushups', 'hf-push-body'],
    ['band-pull-aparts', 'hf-pull-torso-breath', 'band'],
    ['band-seated-row', 'hf-pull-torso-breath', 'band'],
    ['chair-step-ups-tempo', 'hf-lunge-torso', 'chair'],
    ['chair-incline-pushups', 'hf-push-body', 'chair'],
    ['chair-box-squat', 'hf-squat-torso', 'chair'],
    ['hamstring-hinge-stretch', 'hf-strlow-torso'],
    ['butterfly-groin-stretch', 'hf-strlow-torso'],
    ['chest-doorway-opener', 'hf-strup-torso'],
    ['mat-bicycle-crunches', 'hf-core-narm'],
  ])('renders connected movement for %s without the generic pose', (id, fallback, prop?: string) => {
    const exercise = EXERCISES.find((e) => e.id === id)!;
    const markup = renderToStaticMarkup(<ExerciseFigure pattern={exercise.pattern} exerciseId={id} />);
    expect(markup).toContain('viewBox="0 0 180 140"');
    expect(markup).toContain('<animateTransform');
    expect(markup).not.toContain(fallback);
    expect(markup).not.toMatch(/scaleY|NaN|Infinity|hf-fig-joint/);
    if (prop) expect(markup).toContain(`data-prop="${prop}"`);
  });

  it('uses ten distinct decorative builder drawings in the parent color', () => {
    const names = ['warmup', 'strength', 'stretching', 'endurance', 'none', 'chair',
      'dumbbells', 'resistance-band', 'water-bottles', 'mat'] as const;
    const icons = names.map((name) => renderToStaticMarkup(<BuilderIcon name={name} size={16} />));
    expect(new Set(icons).size).toBe(10);
    for (const icon of icons) {
      expect(icon).toContain('aria-hidden="true"');
      expect(icon).toContain('viewBox="0 0 24 24"');
      expect(icon).toContain('currentColor');
    }
  });

  it('renders the forearm plank without any moving joints or guide animation', () => {
    const markup = renderToStaticMarkup(<ExerciseFigure pattern="core-plank" exerciseId="forearm-plank" />);
    expect(markup).not.toContain('<animate');
    expect(markup).not.toContain('hf-fig-guide');
    expect(markup).not.toContain('hf-plank-body');
  });

  it('renders prone swimmers with four alternating diagonal limb lifts and a face-down torso', () => {
    const markup = renderToStaticMarkup(<ExerciseFigure pattern="pull" exerciseId="prone-swimmers" />);
    const motions = [...markup.matchAll(/<animateTransform[^>]+values="([^"]+)"/g)].map((m) => m[1].split(';').map(Number));
    expect(motions).toHaveLength(4);
    // Far leg / far arm / near leg / near arm, at the two opposite peaks.
    expect(motions.map((values) => values[0])).toEqual([90, -114, 110, -90]);
    expect(motions.map((values) => values[16])).toEqual([110, -90, 90, -114]);
    expect(markup).toContain('translate(77, 112.5) rotate(90)');
    expect(markup).not.toContain('hf-pull-torso-breath');
  });

  it('renders mountain climbers with alternating animated legs, not the shared plank', () => {
    const markup = renderToStaticMarkup(<ExerciseFigure pattern="core-plank" exerciseId="mountain-climbers-slow" />);
    expect(markup).toContain('<animateTransform');
    expect(markup).toContain('rotate(-70)');
    expect(markup).not.toContain('hf-plank-body');
  });

  it('renders a toe pivot and overhead arm motion for the squat-to-reach', () => {
    const markup = renderToStaticMarkup(<ExerciseFigure pattern="squat" exerciseId="quiet-squat-to-reach" />);
    expect(markup).toContain('translate(99.5, 123.8)');
    expect(markup).toContain('values="0;');
    expect(markup).toContain(';26;');
    expect(markup).toContain(';-170;');
  });

  it('animates the actual spine path and tilts both supports from planted anchors', () => {
    const markup = renderToStaticMarkup(<ExerciseFigure pattern="mobility-spine" />);
    expect(markup).toContain('<animate attributeName="d"');
    expect(markup).toContain('translate(64, 118)');
    expect(markup).toContain('translate(118, 120)');
    expect(markup).toContain('M64 91 C82 91 100 91 118 91');
    expect(markup).not.toContain('hf-spine-curve');
  });

  it('uses a running gait for high knees while keeping jumping jacks unchanged', () => {
    const run = renderToStaticMarkup(<ExerciseFigure pattern="cardio-high-impact" exerciseId="high-knees-jog" />);
    const jack = renderToStaticMarkup(<ExerciseFigure pattern="cardio-high-impact" exerciseId="jumping-jacks" />);
    expect(run).toContain('<animateTransform');
    expect(run).not.toContain('hf-jack-body');
    expect(jack).toContain('hf-jack-body');
  });

  it('animates mobility-hips with constant-length native IK instead of rubber-stretching scaleY', () => {
    const markup = renderToStaticMarkup(<ExerciseFigure pattern="mobility-hips" />);
    expect(markup).toContain('<animateTransform');
    expect(markup).not.toContain('hf-hips-rear-thigh');
    expect(markup).not.toContain('scaleY');
  });

  it('renders dedicated postures for prone superman, glute bridge, standing thoracic openers, and wall calf stretch', () => {
    const superman = renderToStaticMarkup(<ExerciseFigure pattern="pull" exerciseId="superman-back-extension" />);
    expect(superman).toContain('<animateTransform');
    expect(superman).not.toContain('hf-pull-torso-breath');

    const bridge = renderToStaticMarkup(<ExerciseFigure pattern="hinge" exerciseId="glute-bridge" />);
    expect(bridge).toContain('<animateTransform');
    expect(bridge).not.toContain('hf-hinge-torso');

    const thoracic = renderToStaticMarkup(<ExerciseFigure pattern="mobility-spine" exerciseId="thoracic-openers" />);
    expect(thoracic).toContain('<animateTransform');
    expect(thoracic).not.toContain('<animate attributeName="d"');

    const wallCalf = renderToStaticMarkup(<ExerciseFigure pattern="stretch-lower" exerciseId="calf-wall-stretch" />);
    expect(wallCalf).toContain('x1="138"');
    expect(wallCalf).not.toContain('hf-strlow-torso');
  });

  it('renders isometric holds without animation for side plank and hollow hold', () => {
    const sidePlank = renderToStaticMarkup(<ExerciseFigure pattern="core-plank" exerciseId="side-plank-forearm" />);
    expect(sidePlank).not.toContain('<animate');
    expect(sidePlank).not.toContain('hf-plank-body');

    const hollow = renderToStaticMarkup(<ExerciseFigure pattern="core-floor" exerciseId="mat-hollow-hold" />);
    expect(hollow).not.toContain('<animate');
    expect(hollow).not.toContain('hf-core-narm');
  });
});
