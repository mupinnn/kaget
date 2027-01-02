import { deleteIncomeSource, renameIncomeSource } from "@kaget/core/records";
import { MAX_NAME_LENGTH } from "@kaget/core/setup";
import { ConfirmSheet } from "@kaget/ui/confirm-sheet";
import { ErrorMessage } from "@kaget/ui/error-message";
import { IconButton } from "@kaget/ui/icon-button";
import { DeleteIcon } from "@kaget/ui/icons";
import { List } from "@kaget/ui/list-row";
import { TextField } from "@kaget/ui/text-field";
import { useEffect, useRef, useState } from "react";
import { useChange, useLedger } from "../../data/queries";
import { useExplain } from "../../lib/refusal";
import { AddIncomeSource } from "../records/add-income-source";

/** Renames, deletes and adds the sources of income. A name saves when its field loses focus. */
export function IncomeSourcesForm() {
  const sources = useLedger().settings?.incomeSources ?? [];
  const explain = useExplain();
  const save = useChange();
  const remove = useChange();
  /** Typed but not saved yet, by the saved name. */
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [target, setTarget] = useState("");
  const [asking, setAsking] = useState(false);

  const rename = (source: string) => {
    const name = drafts[source];
    if (name === undefined) return;
    save.mutate((current) => renameIncomeSource(current, source, name), {
      onSuccess: () => setDrafts(({ [source]: _, ...rest }) => rest),
      onError: (error) => setErrors((current) => ({ ...current, [source]: explain(error) })),
    });
  };

  // Going back can close this without the field losing focus first.
  const renameAll = useRef(() => {});
  renameAll.current = () => Object.keys(drafts).forEach(rename);
  useEffect(() => () => renameAll.current(), []);

  return (
    <>
      <p className="text-label font-normal text-muted">
        Renaming also renames past income. Deleting keeps the name on past records.
      </p>
      <List className="md:p-0">
        {sources.map((source, index) => (
          // By place, so that a field keeps its focus when its name changes.
          <div key={index} className="flex items-start gap-8 py-6">
            <TextField
              hideLabel
              label={`Name of ${source}`}
              maxLength={MAX_NAME_LENGTH}
              value={drafts[source] ?? source}
              error={errors[source]}
              onChange={(event) => {
                setDrafts({ ...drafts, [source]: event.target.value });
                setErrors({ ...errors, [source]: undefined });
              }}
              onBlur={() => rename(source)}
              onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
            />
            <IconButton
              label={`Delete ${source}`}
              disabled={sources.length === 1}
              className="bg-ground"
              onClick={() => {
                setTarget(source);
                setAsking(true);
              }}
            >
              <DeleteIcon width={18} height={18} />
            </IconButton>
          </div>
        ))}
      </List>
      {remove.error && <ErrorMessage role="alert">{explain(remove.error)}</ErrorMessage>}
      <AddIncomeSource />
      <ConfirmSheet
        open={asking}
        onOpenChange={(details) => setAsking(details.open)}
        title={`Delete ${target}?`}
        description="You can’t pick it for new income. Past records keep the name."
        confirmLabel="Delete source"
        onConfirm={() =>
          remove.mutate((current) => deleteIncomeSource(current, target), {
            onSettled: () => setAsking(false),
          })
        }
      />
    </>
  );
}
