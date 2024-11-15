import React, { Dispatch, RefObject, SetStateAction, useEffect, useRef, useState } from "react";
import cn from "classnames";
import styles from "./Dropdown.module.sass";
import { FiChevronDown } from "react-icons/fi";

type PageProps = {
  className?: string;
  headClass?: string;
  bodyClass?: string;
  label?: string;
  name?: string;
  value: string | number | boolean | undefined;
  options: Array<string | number | boolean> | { [key: string]: string | number | boolean };
  readOnly?: boolean;
  setValue: Dispatch<SetStateAction<any>>;
};

function listenForOutsideClicks(
  listening: boolean,
  setListening: Dispatch<SetStateAction<boolean>>,
  menuRef: RefObject<HTMLDivElement | null>,
  setIsOpen: Dispatch<SetStateAction<boolean>>
) {
  return () => {
    if (listening) return;
    if (!menuRef.current) return;
    setListening(true);
    [`click`, `touchstart`].forEach((type) => {
      document.addEventListener(`click`, (evt) => {
        if (!menuRef.current) return;
        if (menuRef.current.contains(evt.target as Node)) return;
        setIsOpen(false);
      });
    });
  };
}

function getKeyByValue(object: { [key: string]: any }, value: any) {
  return Object.keys(object).find((key) => object[key] === value);
}

const Dropdown = ({ className, headClass, bodyClass, label, name, value, options, readOnly, setValue }: PageProps) => {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [listening, setListening] = useState(false);

  const handleClick = (value: any) => {
    setValue(value);
    setVisible(false);
  };

  useEffect(() => listenForOutsideClicks(listening, setListening, menuRef, setVisible), []);

  return (
    <div>
      {label && <label className={styles.label}>{label}</label>}
      {name && <input type="hidden" name={name} value={value?.toString()} />}
      <div ref={menuRef} className={cn(styles.dropdown, className, { [styles.active]: visible })}>
        <div className={cn(styles.head, headClass)} onClick={() => setVisible(readOnly ? false : !visible)}>
          <div className={styles.selection}>{Array.isArray(options) ? value : getKeyByValue(options, value)}</div>
          <div className={styles.arrow}>
            <FiChevronDown size={12} />
          </div>
        </div>
        <div className={cn(styles.body, bodyClass)}>
          {Array.isArray(options)
            ? options.map((x, index) => (
                <div
                  className={cn(styles.option, {
                    [styles.selectioned]: x === value,
                  })}
                  onClick={() => handleClick(x)}
                  key={index}
                >
                  {x}
                </div>
              ))
            : Object.entries(options).map(([key, x], index) => (
                <div
                  className={cn(styles.option, {
                    [styles.selectioned]: x === value,
                  })}
                  onClick={() => handleClick(x)}
                  key={index}
                >
                  {key}
                </div>
              ))}
        </div>
      </div>
    </div>
  );
};

export default Dropdown;
