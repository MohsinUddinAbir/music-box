import React from "react";
import cn from "classnames";
import { createPortal } from "react-dom";
import styles from "./Loader.module.sass";

type PageProps = {
  className?: string;
  color?: string;
  message?: string;
};

const LoaderTx = ({ className, color, message }: PageProps) => {
  return typeof window !== "undefined"
    ? createPortal(
        <div className={styles.modal}>
          <div className="w-full h-full flex items-center justify-center">
            <div className="p-8">
              <div className="h-20 flex justify-center">
                <div
                  className={cn(styles.loader, className, {
                    [styles.loaderWhite]: color === "white",
                  })}
                ></div>
              </div>
              <div className="text-2xl mt-10 text-center">{message ? message : "Please stay here until you get a confirmation."} </div>
            </div>
          </div>
        </div>,
        document.body
      )
    : null;
};

export default LoaderTx;
