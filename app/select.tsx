"use client";

import * as Menu from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

export function Select({
  label,
  value,
  options,
  set,
  action,
}: {
  label: string;
  value: string;
  options: readonly (string | { value: string; text: string })[];
  set: (value: string) => void;
  action?: React.ReactNode;
}) {
  return (
    <Menu.Root value={value} onValueChange={set}>
      <Menu.Trigger
        aria-label={label}
        className={action ? "dropdown pick" : "dropdown"}
      >
        {action ?? <Menu.Value>{value}</Menu.Value>}
        <Menu.Icon asChild>
          <ChevronDown className="caret" />
        </Menu.Icon>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          className={action ? "choices task-choices" : "choices"}
        >
          <Menu.Viewport className="choice-list">
            {options.map((option) => {
              const { value: id, text } =
                typeof option === "string"
                  ? { value: option, text: option }
                  : option;
              return (
                <Menu.Item
                  key={id}
                  value={id}
                  textValue={text}
                  className="choice"
                >
                  <Menu.ItemText>{text}</Menu.ItemText>
                  <Menu.ItemIndicator>
                    <Check />
                  </Menu.ItemIndicator>
                </Menu.Item>
              );
            })}
          </Menu.Viewport>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
