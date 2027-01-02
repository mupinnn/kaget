import { addIncomeSource, findIncomeSource } from "@kaget/core/records";
import { MAX_NAME_LENGTH } from "@kaget/core/setup";
import { Button } from "@kaget/ui/button";
import { TextField } from "@kaget/ui/text-field";
import { useState } from "react";
import { useChange, useLedger } from "../../data/queries";

/** A button that turns into a field for the name of a new source. */
export function AddIncomeSource({ onAdded }: { onAdded?: (name: string) => void }) {
  const ledger = useLedger();
  const save = useChange();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  const add = () => {
    if (!name.trim()) return;
    save.mutate((current) => addIncomeSource(current, name), {
      onSuccess: () => {
        // Typing one that exists picks it.
        onAdded?.(findIncomeSource(ledger, name) ?? name.trim());
        setName("");
        setOpen(false);
      },
    });
  };

  if (!open) {
    return (
      <Button variant="add" onClick={() => setOpen(true)}>
        + Add income source
      </Button>
    );
  }
  return (
    <div className="flex gap-8">
      <TextField
        autoFocus
        variant="standalone"
        label="New income source"
        placeholder="Source name"
        className="md:bg-ground"
        maxLength={MAX_NAME_LENGTH}
        value={name}
        onChange={(event) => setName(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          // Adds the source instead of saving the income.
          event.preventDefault();
          add();
        }}
      />
      <Button className="h-field w-auto rounded-field" disabled={!name.trim()} onClick={add}>
        Add
      </Button>
    </div>
  );
}
