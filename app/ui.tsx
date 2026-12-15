"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { Sun, Moon, Monitor, Menu, X, Database, Download } from "lucide-react";
import { restore, useApp } from "../lib/store";
import { State, schema, progress } from "../lib/model";
const variants = cva("button", {
  variants: {
    variant: { primary: "primary", outline: "outlineButton", ghost: "ghost" },
  },
});
export function Button({
  asChild,
  variant = "outline",
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean;
  variant?: "primary" | "outline" | "ghost";
}) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={variants({ variant })} {...props} />;
}
function Modal({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="icon" aria-label={title} title={title}>
        {icon}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content aria-describedby={undefined} className="modal panel">
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Close
            className="icon absolute right-4 top-4"
            aria-label="Close"
          >
            <X />
          </Dialog.Close>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
function Backup() {
  const { s, save } = useApp(),
    [draft, set] = useState<State>(),
    [msg, say] = useState("");
  return (
    <div className="stack">
      <p>
        Progress lives in this browser. Clearing site data removes it. Backups
        include private notes. Store them securely.
      </p>
      <Button
        onClick={() => {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob([JSON.stringify(s, null, 2)], {
              type: "application/json",
            }),
          );
          a.download = "SpringPath.json";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        }}
      >
        <Download />
        Export progress
      </Button>
      <label>
        Import progress
        <input
          type="file"
          accept=".json"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            e.target.value = "";
            set(undefined);
            say("");
            try {
              set(schema.parse(JSON.parse(await f.text())));
            } catch {
              say("Invalid or incompatible backup. No changes made.");
            }
          }}
        />
      </label>
      {draft && (
        <>
          <p>
            {progress(draft).done} tasks complete ·{" "}
            {Object.keys(draft.scores).length} skill records ·{" "}
            {Object.keys(draft.evidence).length} claims. This replaces all
            current progress and preferences.
          </p>
          <Button
            variant="primary"
            onClick={() => {
              save(draft, true);
              set(undefined);
              say(useApp.getState().error || "Progress restored.");
            }}
          >
            Replace current progress
          </Button>
        </>
      )}
      <span role="status">{msg}</span>
    </div>
  );
}
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(),
    { s, ready, error, save } = useApp();
  useEffect(restore, []);
  useEffect(() => {
    if (ready) document.documentElement.dataset.theme = s.theme;
  }, [ready, s.theme]);
  function nav(mobile = false) {
    return ["Overview", "Roadmap", "Skills", "Projects", "Evidence"].map(
      (name, i) => {
        const href = i ? "/" + name.toLowerCase() + "/" : "/";
        const link = (
          <Link
            key={name}
            href={href}
            aria-current={
              path.replace(/\/$/, "") === href.slice(0, -1) ? "page" : undefined
            }
          >
            {name}
          </Link>
        );
        return mobile ? (
          <Dialog.Close key={name} asChild>
            {link}
          </Dialog.Close>
        ) : (
          link
        );
      },
    );
  }
  return (
    <>
      <header>
        <div className="wrap row">
          <Link className="brand" href="/">
            <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
              <rect width="32" height="32" rx="9" fill="var(--red)" />
              <path
                d="M6 22L14 9h7l-8 13h6l7-11"
                fill="none"
                stroke="white"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
            </svg>
            SpringPath
          </Link>
          <nav>{nav()}</nav>
          <div className="row tools">
            <Modal
              title="Appearance"
              icon={
                s.theme === "Dark" ? (
                  <Moon />
                ) : s.theme === "Light" ? (
                  <Sun />
                ) : (
                  <Monitor />
                )
              }
            >
              <div className="stack">
                {(["Light", "Dark", "System"] as const).map((t) => (
                  <Dialog.Close asChild key={t}>
                    <Button
                      aria-pressed={s.theme === t}
                      onClick={() => save({ theme: t })}
                    >
                      {t}
                    </Button>
                  </Dialog.Close>
                ))}
              </div>
            </Modal>
            <Modal title="Manage data" icon={<Database />}>
              <Backup />
            </Modal>
            <div className="mobile">
              <Modal title="Navigation" icon={<Menu />}>
                <nav>{nav(true)}</nav>
              </Modal>
            </div>
          </div>
        </div>
      </header>
      <main className="wrap">
        {error && (
          <p className="warning" role="alert">
            {error}
          </p>
        )}
        {ready ? children : <p>Loading workspace…</p>}
      </main>
    </>
  );
}
