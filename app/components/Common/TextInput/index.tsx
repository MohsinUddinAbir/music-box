import React from "react";
import cn from "classnames";
import styles from "./TextInput.module.sass";

interface PageProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  inputClass?: string;
  className?: string;
  rows?: number;
  label?: string;
  required?: boolean;
  multiline?: boolean;
}

const TextInput = ({ className, inputClass, label, rows = 3, required = false, multiline = false, ...props }: PageProps) => {
  return (
    <div className={cn(styles.field, className)}>
      {label && (
        <div className={styles.label}>
          {label} {required && <span className="font-bold text-red-500">*</span>}
        </div>
      )}
      <div className={styles.wrap}>
        {multiline ? (
          <textarea className={cn(styles.input, styles.textarea, inputClass)} rows={rows} {...props}></textarea>
        ) : (
          <input className={cn(styles.input, inputClass)} {...props} />
        )}
      </div>
    </div>
  );
};

export default TextInput;
