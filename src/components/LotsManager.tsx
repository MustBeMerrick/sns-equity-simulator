import { useRef, useState } from 'react'
import type { Lot } from '../types'
import { vestedSharesAsOf } from '../lib/calculations'
import { fmtNumber } from '../lib/format'
import { LotForm } from './LotForm'

interface Props {
  lots: Lot[]
  onAdd: (lot: Lot) => void
  onUpdate: (lot: Lot) => void
  onDelete: (id: string) => void
  onExport: () => void
  onImport: (file: File) => void
}

function nextLabel(lots: Lot[]): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  for (const letter of letters) {
    const label = `Lot ${letter}`
    if (!lots.some((l) => l.label === label)) return label
  }
  return `Lot ${lots.length + 1}`
}

export function LotsManager({ lots, onAdd, onUpdate, onDelete, onExport, onImport }: Props) {
  const [mode, setMode] = useState<'closed' | 'add' | string>('closed')
  const fileInput = useRef<HTMLInputElement>(null)

  return (
    <section className="card">
      <div className="card-header justify-between">
        <span>Your Lots</span>
        {mode === 'closed' && (
          <div className="flex items-center gap-3">
            <button onClick={() => fileInput.current?.click()} className="text-xs text-accent-700 hover:underline">
              Import
            </button>
            {lots.length > 0 && (
              <button onClick={onExport} className="text-xs text-accent-700 hover:underline">
                Export
              </button>
            )}
            <button
              onClick={() => setMode('add')}
              className="px-3 py-1.5 text-sm rounded-md bg-accent-600 text-white hover:bg-accent-700"
            >
              + Add Lot
            </button>
            {/* No `accept` filter: iOS greys out files with unrecognized extensions like .sns */}
            <input
              ref={fileInput}
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) onImport(file)
              }}
            />
          </div>
        )}
      </div>

      <div className="p-3 sm:p-5 flex flex-col gap-3">
        {lots.length === 0 && mode === 'closed' && (
          <p className="text-sm text-slate-500">
            No lots yet. Add your first grant — strike price, share quantity, and vesting schedule — to get
            started.
          </p>
        )}

        {lots.map((lot) =>
          mode === lot.id ? (
            <LotForm
              key={lot.id}
              initial={lot}
              nextLabel={lot.label}
              onSave={(updated) => {
                onUpdate(updated)
                setMode('closed')
              }}
              onCancel={() => setMode('closed')}
            />
          ) : (
            <div
              key={lot.id}
              className="flex items-start sm:items-center justify-between gap-3 border border-slate-200 rounded-lg px-3 sm:px-4 py-2.5"
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 sm:gap-6 text-sm">
                <span className="font-medium w-full sm:w-20">{lot.label}</span>
                <span className="text-slate-500">Strike ${lot.strike.toFixed(2)}</span>
                <span className="text-slate-500">{fmtNumber(lot.totalShares)} shares</span>
                <span className="text-slate-500">{fmtNumber(vestedSharesAsOf(lot))} vested</span>
                {!!lot.alreadySold && <span className="text-slate-500">{fmtNumber(lot.alreadySold)} sold</span>}
              </div>
              <div className="flex gap-3 sm:gap-2">
                <button
                  onClick={() => setMode(lot.id)}
                  className="py-1 sm:py-0 text-xs text-accent-700 hover:underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(lot.id)}
                  className="py-1 sm:py-0 text-xs text-slate-400 hover:text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ),
        )}

        {mode === 'add' && (
          <LotForm
            nextLabel={nextLabel(lots)}
            onSave={(lot) => {
              onAdd(lot)
              setMode('closed')
            }}
            onCancel={() => setMode('closed')}
          />
        )}
      </div>
    </section>
  )
}
