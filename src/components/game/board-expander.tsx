import type { ReactNode } from 'react';
import { BoardPreview } from '@/components/game/board-preview';
import { Panel } from '@/components/ui';

type Units = Array<{ id: string; star: number; items: string[]; freq: number }>;

/**
 * The comp page's "Typical board" panel: the unit list with the recommended board beside it (below it on phones).
 * `positions` false: the list alone (the game data does not say where this set's champions stand).
 */
export function TypicalBoardPanel({ units, positions = true, children }: { units: Units; positions?: boolean; children: ReactNode }) {
  if (!positions) return <Panel title="Typical board">{children}</Panel>;
  return (
    <Panel title="Typical board">
      {/* The board sizes its hexes by this container's width: full size beside the list, the whole board on a phone. */}
      <div className="@container flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-8">
        <div className="min-w-0 flex-1">{children}</div>
        <div className="shrink-0 lg:border-l lg:border-line lg:pl-8">
          <BoardPreview units={units} px={54} />
        </div>
      </div>
    </Panel>
  );
}
