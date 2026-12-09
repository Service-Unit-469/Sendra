import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import type React from "react";
import { useEffect, useId, useRef, useState } from "react";
import { DropdownIndicator } from "../../../icons/DropdownIndicator";

export interface Dropdownprops {
  withSearch?: boolean;
  inModal?: boolean;
  disabled?: boolean;
  onChange: (value: string) => void;
  values: {
    name: string;
    value: string;
  }[];
  selectedValue: string;
  className?: string;
  ariaLabel?: string;
}

/**
 * @param root0
 * @param root0.onChange
 * @param root0.values
 * @param root0.selectedValue
 * @param root0.className
 * @param root0.withSearch
 * @param root0.inModal
 * @param root0.disabled
 */
export default function Dropdown({ onChange, values, selectedValue, className, withSearch = false, inModal = false, disabled = false, ariaLabel = "Select a value" }: Dropdownprops) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const listboxId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [query, setQuery] = useState("");
  const filteredValues = values.filter((value) => value.name.toLowerCase().startsWith(query.toLowerCase()));

  const focusOption = (index: number) => {
    if (filteredValues.length === 0) return;
    const nextIndex = (index + filteredValues.length) % filteredValues.length;
    setActiveIndex(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  };

  const closeDropdown = (restoreFocus = false) => {
    setOpen(false);
    setQuery("");
    if (restoreFocus) triggerRef.current?.focus();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node) && open) {
        closeDropdown();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (withSearch) {
      searchRef.current?.focus();
    } else {
      const selectedIndex = filteredValues.findIndex((value) => value.value === selectedValue);
      focusOption(Math.max(selectedIndex, 0));
    }
  }, [open, withSearch, selectedValue, values]);

  const selectValue = (value: string) => {
    onChange(value);
    closeDropdown(true);
  };

  const handlePopoverKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeDropdown(true);
    } else if (event.key === "Tab") {
      closeDropdown();
    }
  };

  return (
    <div ref={ref} className={className ?? ""}>
      <div className="relative mt-1 w-full">
        <button
          ref={triggerRef}
          type="button"
          className={`${
            disabled ? "cursor-default bg-neutral-100" : "cursor-pointer bg-white"
          } relative w-full rounded border border-neutral-300 py-2 pl-3 pr-10 text-left focus:border-neutral-500 focus:outline-hidden focus:ring-1 focus:ring-neutral-500 sm:text-sm`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-label={ariaLabel}
          onClick={() => {
            if (!disabled) {
              if (open) {
                closeDropdown();
              } else {
                const selectedIndex = values.findIndex((value) => value.value === selectedValue);
                setActiveIndex(Math.max(selectedIndex, 0));
                setOpen(true);
              }
            }
          }}
          onKeyDown={(event) => {
            if (disabled || !["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) return;
            event.preventDefault();
            if (!open) {
              const selectedIndex = values.findIndex((value) => value.value === selectedValue);
              setActiveIndex(Math.max(selectedIndex, 0));
              setOpen(true);
            } else if (event.key === "ArrowDown") {
              focusOption(activeIndex + 1);
            } else if (event.key === "ArrowUp") {
              focusOption(activeIndex - 1);
            }
          }}
        >
          <span className="block flex items-center truncate">
            {values.find((v) => v.value === selectedValue)
              ? `${values
                  .find((v) => v.value === selectedValue)
                  ?.name.charAt(0)
                  .toUpperCase()}${values
                  .find((v) => v.value === selectedValue)
                  ?.name.slice(1)
                  .toLowerCase()}`
              : "No value selected"}
          </span>
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
            <DropdownIndicator open={open} />
          </span>
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className={`${inModal ? "fixed w-64" : "absolute w-full"} z-50 mt-1 max-h-72 rounded-md border border-black border-opacity-10 bg-white text-base shadow-lg focus:outline-hidden sm:text-sm`}
              onKeyDown={handlePopoverKeyDown}
            >
              <div className="sticky top-0 z-50 bg-white">
                {withSearch ? (
                  <>
                    <div className="relative cursor-default select-none px-3 py-2 text-neutral-800">
                      <input
                        ref={searchRef}
                        type="search"
                        name="search"
                        aria-label="Search options"
                        autoComplete={"off"}
                        className="block w-full rounded-sm border-neutral-300 border-opacity-5 focus:border-neutral-800 sm:text-sm"
                        placeholder={"Search"}
                        onChange={(e) => {
                          setQuery(e.target.value);
                          setActiveIndex(0);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "ArrowDown") {
                            event.preventDefault();
                            focusOption(0);
                          } else if (event.key === "ArrowUp") {
                            event.preventDefault();
                            focusOption(filteredValues.length - 1);
                          } else if (event.key === "Enter" && filteredValues[0]) {
                            event.preventDefault();
                            selectValue(filteredValues[0].value);
                          }
                        }}
                      />
                    </div>
                    <hr />
                  </>
                ) : null}
              </div>

              <div
                className={"scrollbar-w-2 scrollbar scrollbar-thumb-rounded-full scrollbar-thumb-neutral-400 scrollbar-track-neutral-100 max-h-52 overflow-y-scroll p-1"}
                id={listboxId}
                role="listbox"
                aria-label={ariaLabel}
              >
                {filteredValues.length === 0 ? (
                  <div className="relative cursor-default select-none py-2.5 pl-3 pr-9 text-neutral-800">No results found</div>
                ) : (
                  filteredValues.map((value, index) => {
                    return (
                      <div
                        key={`x-${value.name}-${value.value}`}
                        ref={(element) => {
                          optionRefs.current[index] = element;
                        }}
                        role="option"
                        aria-selected={value.value === selectedValue}
                        tabIndex={-1}
                        className="relative flex cursor-pointer select-none items-center rounded-md py-2.5 pl-2.5 text-neutral-800 transition ease-in-out hover:bg-neutral-100 focus-visible:bg-neutral-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-neutral-500"
                        onClick={() => selectValue(value.value)}
                        onKeyDown={(event) => {
                          if (event.key === "ArrowDown") {
                            event.preventDefault();
                            focusOption(index + 1);
                          } else if (event.key === "ArrowUp") {
                            event.preventDefault();
                            focusOption(index - 1);
                          } else if (event.key === "Home") {
                            event.preventDefault();
                            focusOption(0);
                          } else if (event.key === "End") {
                            event.preventDefault();
                            focusOption(filteredValues.length - 1);
                          } else if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            selectValue(value.value);
                          }
                        }}
                      >
                        <span className="truncate">{value.name.charAt(0).toUpperCase() + value.name.slice(1).toLowerCase()}</span>
                        {value.value === selectedValue ? (
                          <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-800">
                            <Check size={18} />
                          </span>
                        ) : null}
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
