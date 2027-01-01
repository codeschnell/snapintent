import { Fragment, useState, type ReactNode } from "react";
import { FolderInput, Heart, X } from "lucide-react";
import {
  library,
  fileImages,
  fullStorage,
  quotaExceeded,
  type Folder,
} from "../lib/library";
import { masked } from "../lib/retrieval";
import type { Shot } from "../lib/rules";
import { Dialog } from "./Dialog";

export function FolderDialog({
  folders,
  ids,
  close,
  done,
}: {
  folders: Folder[];
  ids: string[];
  close: () => void;
  done: (id: string) => void;
}) {
  const moving = ids.length > 0;
  const [destination, choose] = useState(
    moving && folders.length ? folders[0].id : "new",
  );
  const [name, edit] = useState("");
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  return (
    <Dialog
      title={moving ? "Move to folder" : "New folder"}
      close={() => {
        if (!busy) close();
      }}
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          wait(true);
          try {
            done(await fileImages(ids, destination, name));
          } catch (e) {
            fail(
              quotaExceeded(e)
                ? fullStorage
                : e instanceof Error
                  ? e.message
                  : "Could not save this folder.",
            );
            wait(false);
          }
        }}
      >
        {moving && (
          <>
            <p>
              {ids.length} selected. Moving replaces the current folder. Images
              stay in Gallery.
            </p>
            <label>
              Destination
              <select
                value={destination}
                onChange={(e) => {
                  choose(e.target.value);
                  fail("");
                }}
              >
                {folders.map((f) => (
                  <option value={f.id} key={f.id}>
                    {f.name}
                  </option>
                ))}
                <option value="new">+ New folder</option>
                <option value="">No folder</option>
              </select>
            </label>
          </>
        )}
        {destination === "new" && (
          <label>
            Folder name
            <input
              required
              maxLength={60}
              placeholder="e.g. Design inspiration"
              value={name}
              onChange={(e) => {
                edit(e.target.value);
                fail("");
              }}
            />
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button
          className="primary"
          disabled={busy || (destination === "new" && !name.trim())}
        >
          {moving ? "Move images" : "Create folder"}
        </button>
      </form>
    </Dialog>
  );
}

export function Favorite({ row }: { row: Shot }) {
  const [error, fail] = useState("");
  return (
    <label
      className="heart"
      title={row.favorite ? "Remove from favorites" : "Add to favorites"}
    >
      <input
        type="checkbox"
        aria-label={
          "Favorite " + (masked(row) ? "hidden screenshot" : row.name)
        }
        checked={!!row.favorite}
        onChange={async (e) => {
          fail("");
          try {
            await library.update(row.id, { favorite: e.target.checked });
          } catch (error) {
            fail(
              quotaExceeded(error) ? fullStorage : "Could not save favorite",
            );
          }
        }}
      />
      <Heart aria-hidden="true" />
      {error && <span role="alert">{error}</span>}
    </label>
  );
}

export function Results({
  section,
  rows,
  folders,
  children,
  chat = false,
  extra,
}: {
  section?: (s: Shot) => string;
  rows: Shot[];
  folders: Folder[];
  children: (s: Shot) => ReactNode;
  chat?: boolean;
  extra?: ReactNode;
}) {
  const [selection, set] = useState<string[]>([]);
  const [moving, move] = useState<string[]>();
  const [notice, report] = useState("");
  const checked = new Set(selection);
  const ids = rows.filter((s) => checked.has(s.id)).map((s) => s.id);
  if (!rows.length && !moving) return null;
  return (
    <>
      <div className="summary organizer">
        <b>
          {ids.length
            ? ids.length + " selected"
            : rows.length + (rows.length === 1 ? " image" : " images")}
        </b>
        {ids.length < rows.length && (
          <button
            onClick={() => {
              set(rows.map((s) => s.id));
              report("");
            }}
          >
            Select all
          </button>
        )}
        {!!ids.length ? (
          <>
            <button className="move" onClick={() => move(ids)}>
              <FolderInput />
              Move to folder
            </button>
            <button aria-label="Clear selection" onClick={() => set([])}>
              <X />
            </button>
          </>
        ) : (
          extra
        )}
      </div>
      {notice && <p role="status">{notice}</p>}
      <div className={chat ? "matches" : "cards"}>
        {rows.map((s, i) => (
          <Fragment key={s.id}>
            {section && (!i || section(rows[i - 1]) !== section(s)) && (
              <h2 className="result-section" data-group={section(s)}>
                {section(s)}
              </h2>
            )}
            <div className="result">
              <input
                className="pick"
                type="checkbox"
                aria-label={
                  "Select " + (masked(s) ? "hidden screenshot" : s.name)
                }
                checked={checked.has(s.id)}
                onChange={(e) => {
                  report("");
                  set(
                    e.target.checked
                      ? [...ids, s.id]
                      : ids.filter((id) => id !== s.id),
                  );
                }}
              />
              {children(s)}
              <Favorite row={s} />
            </div>
          </Fragment>
        ))}
      </div>
      {moving && (
        <FolderDialog
          folders={folders}
          ids={moving}
          close={() => move(undefined)}
          done={(id) => {
            report(
              id
                ? "Moved " +
                    moving.length +
                    " to " +
                    (folders.find((f) => f.id === id)?.name ??
                      "the new folder") +
                    "."
                : "Removed from folder.",
            );
            move(undefined);
            set([]);
          }}
        />
      )}
    </>
  );
}
