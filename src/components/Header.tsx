import { History, Home } from 'lucide-react';
import { PelicanMark } from './PelicanMark';

export interface HeaderProps {
  dormMode: boolean;
  historyCount: number;
  onOpenHistory: () => void;
}

export function Header({ dormMode, historyCount, onOpenHistory }: HeaderProps) {
  return (
    <header className="hf-header">
      <div className="hf-header-inner">
        <div className="hf-brand">
          <div className="hf-brand-mark">
            <PelicanMark size={40} />
          </div>
          <div className="hf-brand-text">
            <div className="hf-brand-title">
              <span>HERZEN</span>
              <span className="hf-brand-slash">/</span>
              <span>FIT</span>
            </div>
            <div className="hf-brand-sub">Студенческая лаборатория движения</div>
          </div>
        </div>

        <div className="hf-header-meta" aria-label="РГПУ им. А. И. Герцена, Набережная реки Мойки 48">
          <div className="hf-header-meta-full">
            <span>РГПУ им. А. И. Герцена</span>
            <span className="hf-vline" aria-hidden="true" />
            <span>Мойка, 48</span>
            <span className="hf-vline" aria-hidden="true" />
            <span>осн. 1797</span>
          </div>
          <div className="hf-header-meta-short">
            <span>Мойка, 48</span>
            <span className="hf-vline" aria-hidden="true" />
            <span>СПб</span>
          </div>
        </div>

        <div className="hf-header-actions">
          {dormMode && (
            <span className="hf-dorm-status-pill" title="Активен тихий режим общежития (2×2 м, без прыжков)">
              <Home size={13} strokeWidth={2} />
              <span>Тихий 2×2 м</span>
            </span>
          )}

          <button
            type="button"
            className="hf-history-btn"
            onClick={onOpenHistory}
            aria-label={`Открыть историю тренировок (${historyCount})`}
          >
            <History size={15} strokeWidth={2} />
            <span>История</span>
            <span className={`hf-history-count ${historyCount > 0 ? 'has-items' : ''}`}>
              {historyCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
