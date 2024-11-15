import React, { Dispatch, RefObject, SetStateAction, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import cn from "classnames";
import { FiX } from "react-icons/fi";
import styles from "./Modal.module.sass";

type PageProps = {
  children: React.ReactNode;
  visible?: boolean;
  setVisible?: Dispatch<SetStateAction<boolean>>;
  disabled?: boolean;
  closeBtn?: boolean;
  outerClassName?: string;
  containerClassName?: string;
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

const Modal = ({ children, visible = false, disabled = false, closeBtn = true, outerClassName, containerClassName, setVisible = () => {} }: PageProps) => {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [listening, setListening] = useState(false);

  const escFunction = useCallback(
    (ev: KeyboardEvent) => {
      if (ev.code === "27") {
        setVisible(false);
      }
    },
    [setVisible]
  );

  useEffect(() => listenForOutsideClicks(listening, setListening, menuRef, setVisible), []);

  useEffect(() => {
    if (typeof window === "object" && !disabled) {
      document.addEventListener("keydown", escFunction, false);
    }
    return () => {
      document.removeEventListener("keydown", escFunction, false);
    };
  }, [escFunction, disabled]);

  return typeof window !== "undefined" && visible
    ? createPortal(
        <div className={styles.modal}>
          <div className={cn(styles.outer, outerClassName)}>
            <div ref={menuRef} className={cn(styles.container, containerClassName)}>
              {children}
              {closeBtn && (
                <button className={cn(styles.close)} onClick={() => setVisible(false)}>
                  <FiX size={20} />
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )
    : null;
};

export default Modal;
