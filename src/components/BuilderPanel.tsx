import {
  Activity,
  Armchair,
  Check,
  Droplets,
  Dumbbell,
  Flame,
  Home,
  Layers,
  Sparkles,
  StretchHorizontal,
  User,
  VolumeX,
} from 'lucide-react';
import type {
  Constraint,
  Equipment,
  FitnessLevel,
  WorkoutConfig,
  WorkoutGoal,
} from '../types/workout';

export interface BuilderPanelProps {
  config: WorkoutConfig;
  onChange: (next: WorkoutConfig) => void;
  matchingCount: number;
}

const GOALS: {
  id: WorkoutGoal;
  index: string;
  label: string;
  description: string;
}[] = [
  {
    id: 'warmup',
    index: '01',
    label: 'Разминка',
    description: 'Суставы, подвижность и мягкий разогрев',
  },
  {
    id: 'endurance',
    index: '02',
    label: 'Выносливость',
    description: 'Ритм, пульсовые интервалы и тонус',
  },
  {
    id: 'strength',
    index: '03',
    label: 'Сила',
    description: 'Мышечная база, контроль и мышцы туловища',
  },
  {
    id: 'stretching',
    index: '04',
    label: 'Растяжка',
    description: 'Гибкость, снятие напряжения, дыхание',
  },
];

const LEVELS: { id: FitnessLevel; label: string; hint: string }[] = [
  { id: 'beginner', label: 'Начинающий', hint: 'База' },
  { id: 'intermediate', label: 'Средний', hint: 'Темп' },
  { id: 'advanced', label: 'Продвинутый', hint: 'Максимум' },
];

const DURATIONS = [10, 15, 20, 30, 45];

const EQUIPMENT_OPTIONS: { id: Equipment; label: string }[] = [
  { id: 'none', label: 'Без инвентаря' },
  { id: 'mat', label: 'Коврик' },
  { id: 'dumbbells', label: 'Гантели' },
  { id: 'resistance-band', label: 'Эластичная лента' },
  { id: 'chair', label: 'Стул' },
  { id: 'water-bottles', label: 'Бутылки с водой' },
];

const DORM_CONSTRAINTS: Constraint[] = ['no-jumps', 'quiet', 'small-space'];

const CONSTRAINT_OPTIONS: { id: Constraint; label: string; isDormCore: boolean }[] = [
  { id: 'no-jumps', label: 'Без прыжков', isDormCore: true },
  { id: 'quiet', label: 'Без шума', isDormCore: true },
  { id: 'small-space', label: 'Мало места (2×2 м)', isDormCore: true },
  { id: 'knee-friendly', label: 'Бережно к коленям', isDormCore: false },
  { id: 'wrist-friendly', label: 'Без опоры на запястья', isDormCore: false },
];

function renderGoalIcon(goal: WorkoutGoal) {
  switch (goal) {
    case 'warmup':
      return <Sparkles size={15} strokeWidth={1.9} />;
    case 'endurance':
      return <Flame size={15} strokeWidth={1.9} />;
    case 'strength':
      return <Dumbbell size={15} strokeWidth={1.9} />;
    case 'stretching':
      return <StretchHorizontal size={15} strokeWidth={1.9} />;
  }
}

function renderEquipmentIcon(equipment: Equipment) {
  switch (equipment) {
    case 'none':
      return <User size={14} strokeWidth={1.9} />;
    case 'mat':
      return <Layers size={14} strokeWidth={1.9} />;
    case 'dumbbells':
      return <Dumbbell size={14} strokeWidth={1.9} />;
    case 'resistance-band':
      return <Activity size={14} strokeWidth={1.9} />;
    case 'chair':
      return <Armchair size={14} strokeWidth={1.9} />;
    case 'water-bottles':
      return <Droplets size={14} strokeWidth={1.9} />;
  }
}

export function BuilderPanel({ config, onChange, matchingCount }: BuilderPanelProps) {
  const handleGoalSelect = (goal: WorkoutGoal) => {
    if (goal === config.goal) return;
    onChange({ ...config, goal });
  };

  const handleLevelSelect = (level: FitnessLevel) => {
    if (level === config.level) return;
    onChange({ ...config, level });
  };

  const handleDurationSelect = (durationMinutes: number) => {
    if (durationMinutes === config.durationMinutes) return;
    onChange({ ...config, durationMinutes });
  };

  const handleEquipmentToggle = (item: Equipment) => {
    if (item === 'none') {
      onChange({ ...config, equipment: ['none'] });
      return;
    }

    const withoutNone = config.equipment.filter((e) => e !== 'none');
    const exists = withoutNone.includes(item);
    const nextGear = exists
      ? withoutNone.filter((e) => e !== item)
      : [...withoutNone, item];

    onChange({
      ...config,
      equipment: nextGear.length === 0 ? ['none'] : nextGear,
    });
  };

  const handleDormModeToggle = () => {
    const nextDorm = !config.dormMode;
    if (nextDorm) {
      const merged = Array.from(new Set<Constraint>([...config.constraints, ...DORM_CONSTRAINTS]));
      onChange({
        ...config,
        dormMode: true,
        constraints: merged,
      });
    } else {
      const remaining = config.constraints.filter((c) => !DORM_CONSTRAINTS.includes(c));
      onChange({
        ...config,
        dormMode: false,
        constraints: remaining,
      });
    }
  };

  const handleConstraintToggle = (constraint: Constraint) => {
    const exists = config.constraints.includes(constraint);
    const nextConstraints = exists
      ? config.constraints.filter((c) => c !== constraint)
      : [...config.constraints, constraint];

    const hasAllDorm = DORM_CONSTRAINTS.every((dc) => nextConstraints.includes(dc));

    onChange({
      ...config,
      constraints: nextConstraints,
      dormMode: hasAllDorm,
    });
  };

  return (
    <aside className="hf-builder" aria-label="Конструктор параметров тренировки">
      <div className="hf-builder-intro">
        <div className="hf-builder-eyebrow-row">
          <span className="hf-eyebrow">НАСТРОЙКА КОМПЛЕКСА</span>
          <span className="hf-pool-counter" title="Количество упражнений в каталоге под выбранные фильтры">
            <span className="hf-pool-dot" aria-hidden="true" />
            <span>Подходит: {matchingCount} упр.</span>
          </span>
        </div>
        <h1 className="hf-builder-title">Конструктор домашней тренировки</h1>
        <p className="hf-builder-lead">
          Персональный план для комнаты или общежития. Комплекс пересчитывается мгновенно под ваш инвентарь и ограничения.
        </p>
      </div>

      {/* 01 / ЦЕЛЬ */}
      <section className="hf-section" aria-labelledby="section-goal-label">
        <div className="hf-section-head">
          <span className="hf-section-index">01 /</span>
          <h2 id="section-goal-label" className="hf-section-label">
            Цель
          </h2>
        </div>

        <div className="hf-goal-grid" role="group" aria-label="Выбор цели тренировки">
          {GOALS.map((goal) => {
            const active = config.goal === goal.id;
            return (
              <button
                key={goal.id}
                type="button"
                className={`hf-goal-tile goal-${goal.id} ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => handleGoalSelect(goal.id)}
              >
                <div className="hf-goal-tile-top">
                  <span className="hf-goal-idx">{goal.index}{active && <Check size={14} strokeWidth={2.5} aria-hidden="true" />}</span>
                  <span className="hf-goal-icon">{renderGoalIcon(goal.id)}</span>
                </div>
                <div className="hf-goal-name">{goal.label}</div>
                <div className="hf-goal-desc">{goal.description}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 02 / ПОДГОТОВКА */}
      <section className="hf-section" aria-labelledby="section-level-label">
        <div className="hf-section-head">
          <span className="hf-section-index">02 /</span>
          <h2 id="section-level-label" className="hf-section-label">
            Подготовка
          </h2>
        </div>

        <div className="hf-segmented" role="group" aria-label="Уровень подготовки">
          {LEVELS.map((lvl) => {
            const active = config.level === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                className={`hf-segmented-btn ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => handleLevelSelect(lvl.id)}
              >
                <span>{lvl.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 03 / ВРЕМЯ */}
      <section className="hf-section" aria-labelledby="section-duration-label">
        <div className="hf-section-head hf-section-head-split">
          <div className="hf-section-head-left">
            <span className="hf-section-index">03 /</span>
            <h2 id="section-duration-label" className="hf-section-label">
              Время
            </h2>
          </div>
          <span className="hf-duration-readout">{config.durationMinutes}:00 МИН</span>
        </div>

        <div className="hf-duration-strip" role="group" aria-label="Длительность тренировки">
          {DURATIONS.map((mins) => {
            const active = config.durationMinutes === mins;
            return (
              <button
                key={mins}
                type="button"
                className={`hf-duration-btn ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => handleDurationSelect(mins)}
              >
                <span className="hf-duration-num">{mins}</span>
                <span className="hf-duration-unit">мин</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 04 / ИНВЕНТАРЬ */}
      <section className="hf-section" aria-labelledby="section-equipment-label">
        <div className="hf-section-head">
          <span className="hf-section-index">04 /</span>
          <h2 id="section-equipment-label" className="hf-section-label">
            Инвентарь
          </h2>
        </div>

        <div className="hf-chip-grid" role="group" aria-label="Доступный инвентарь">
          {EQUIPMENT_OPTIONS.map((eq) => {
            const active = config.equipment.includes(eq.id);
            return (
              <button
                key={eq.id}
                type="button"
                className={`hf-chip ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => handleEquipmentToggle(eq.id)}
              >
                <span className="hf-chip-icon">{renderEquipmentIcon(eq.id)}</span>
                <span>{eq.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 05 / РЕЖИМ ОБЩЕЖИТИЯ И ОГРАНИЧЕНИЯ */}
      <section className="hf-section hf-section-last" aria-labelledby="section-constraints-label">
        <div className="hf-section-head">
          <span className="hf-section-index">05 /</span>
          <h2 id="section-constraints-label" className="hf-section-label">
            Режим общежития и ограничения
          </h2>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={config.dormMode}
          className={`hf-dorm-card ${config.dormMode ? 'is-active' : ''}`}
          onClick={handleDormModeToggle}
        >
          <div className="hf-dorm-card-body">
            <div className="hf-dorm-card-top">
              <span className="hf-dorm-icon">
                {config.dormMode ? <VolumeX size={16} strokeWidth={2} /> : <Home size={16} strokeWidth={2} />}
              </span>
              <span className="hf-dorm-title">Режим общежития</span>
              <span className="hf-dorm-badge">{config.dormMode ? 'ВКЛ' : 'ВЫКЛ'}</span>
            </div>
            <div className="hf-dorm-spec">Без прыжков, тихо для соседей, зона 2×2 м</div>
          </div>

          <span className={`hf-switch-track ${config.dormMode ? 'is-on' : ''}`} aria-hidden="true">
            <span className="hf-switch-thumb" />
          </span>
        </button>

        <div className="hf-constraints-wrap" role="group" aria-label="Индивидуальные ограничения">
          {CONSTRAINT_OPTIONS.map((item) => {
            const active = config.constraints.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={`hf-constraint-chip ${active ? 'is-active' : ''} ${
                  item.isDormCore && config.dormMode ? 'is-dorm-linked' : ''
                }`}
                aria-pressed={active}
                onClick={() => handleConstraintToggle(item.id)}
              >
                <span className="hf-constraint-box" aria-hidden="true">
                  {active ? <Check size={11} strokeWidth={2.7} /> : null}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
