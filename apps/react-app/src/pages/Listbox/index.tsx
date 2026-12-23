import {
  ListboxItem as PrimitiveListboxItem,
  ListboxRoot as PrimitiveListboxRoot,
} from '@fex-design/react/primitive/listbox'
import { Listbox } from '@fex-design/react/ui/listbox'
import { Card } from '@fex-design/react/ui/card'
import { useState } from 'react'
import { Link } from 'react-router'

const tricks = [
  {
    value: 'kickflip',
    label: 'Kickflip',
    description: 'Flip the board 360 degrees along its long axis',
  },
  {
    value: 'heelflip',
    label: 'Heelflip',
    description: 'Flip the board in the opposite direction of a kickflip',
  },
  { value: 'tre-flip', label: 'Tre Flip', description: 'A 360 flip with a backside shove-it' },
  {
    value: 'fs-540',
    label: 'FS 540',
    description: 'Flip the board 540 degrees along its long axis',
  },
  {
    value: 'mc-twist',
    label: '360 Varial McTwist',
    description: 'A 540 inverted aerial with board rotation',
  },
  {
    value: 'the-900',
    label: 'The 900',
    description: 'Legendary 900 aerial rotation pioneered by Tony Hawk',
  },
] as const

type Trick = (typeof tricks)[number]

const renderLabel = (trick: Trick) => (
  <>
    <span className="block truncate text-sm font-medium leading-5 text-foreground">{trick.label}</span>
    <span className="block text-xs leading-5 text-muted-foreground">{trick.description}</span>
  </>
)

export function ListboxPage() {
  const [selectedTrick, setSelectedTrick] = useState<string | number | undefined>('kickflip')
  const [selectedTricks, setSelectedTricks] = useState<(string | number)[]>([
    'kickflip',
    'heelflip',
  ])

  return (
    <main className="min-h-screen bg-secondary-background px-2 md:px-6 py-4">
      <div className="mx-auto w-full max-w-5xl space-y-4">
        <header className="space-y-2">
          <Link className="text-sm text-muted-foreground hover:text-foreground" to="/">
            Back home
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Listbox</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Selection list primitives with controlled, uncontrolled, single, multiple, vertical,
              horizontal and grouped layouts.
            </p>
          </div>
        </header>

        <div className="space-y-4">
          <Card
            title="Primitive"
            description="Headless root and item parts without default item layout."
          >
            <PrimitiveListboxRoot
              selectable
              defaultValue="kickflip"
              className="flex max-w-xl flex-col gap-2"
            >
              {tricks.slice(0, 3).map((trick) => (
                <PrimitiveListboxItem
                  key={trick.value}
                  value={trick.value}
                  className="rounded-md border border-border bg-background p-3 text-sm data-[selected=true]:border-primary/40 data-[selected=true]:bg-primary/5"
                >
                  {trick.label}
                </PrimitiveListboxItem>
              ))}
            </PrimitiveListboxRoot>
          </Card>

          <Card
            title="Single"
            description="Controlled single selection uses onChange instead of onValueChange."
          >
            <Listbox
              options={tricks.slice(0, 4)}
              selectable
              value={selectedTrick}
              labelRender={renderLabel}
              onChange={(value) => setSelectedTrick(Array.isArray(value) ? value[0] : value)}
              className="max-w-xl"
            />
          </Card>

          <Card
            title="Multiple"
            description="Multiple selection returns the selected values array, and change metadata carries the previous and changed values."
          >
            <Listbox
              options={tricks.slice(0, 4)}
              selectable
              multiple
              value={selectedTricks}
              labelRender={renderLabel}
              onChange={(values) =>
                setSelectedTricks(
                  Array.isArray(values) ? values : values === undefined ? [] : [values],
                )
              }
              className="max-w-xl"
            />
          </Card>

          <Card title="Horizontal" description="Horizontal orientation lays items out in rows.">
            <Listbox
              options={tricks.slice(0, 4)}
              selectable
              defaultValue="tre-flip"
              orientation="horizontal"
              labelRender={renderLabel}
              className="max-w-xl"
            />
          </Card>

          <Card
            title="Grouped Items"
            description="Group related options and keep the same selection controller."
          >
            <Listbox
              options={[
                {
                  label: 'Basic Tricks',
                  options: tricks.slice(0, 2),
                },
                {
                  label: 'Advanced Tricks',
                  options: tricks.slice(4),
                },
              ]}
              selectable
              multiple
              defaultValue={['kickflip', 'heelflip']}
              labelRender={renderLabel}
              className="mx-auto max-w-xl"
            />
          </Card>

          <Card
            title="Disabled"
            description="Disabled values can be displayed as selected but cannot be changed by user actions."
          >
            <Listbox
              options={tricks.slice(2, 5).map((trick) =>
                trick.value === 'fs-540' ? { ...trick, disabled: true } : trick,
              )}
              selectable
              defaultValue="fs-540"
              labelRender={renderLabel}
              className="max-w-xl"
            />
          </Card>
        </div>
      </div>
    </main>
  )
}
