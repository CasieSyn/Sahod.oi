"use client";

import { useState, useEffect, forwardRef } from "react";
import { Input } from "./input";
import { cn } from "@/lib/utils";

interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "type"> {
  value?: string | number;
  defaultValue?: string | number;
  onValueChange?: (value: string) => void;
  symbol?: string;
}

export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ className, value, defaultValue, onValueChange, symbol = "₱", name, ...props }, ref) => {
    // Format number with commas
    const formatNumber = (num: string | number | undefined): string => {
      if (num === undefined || num === null || num === "") return "";
      const numStr = String(num).replace(/,/g, "");
      const parsed = parseFloat(numStr);
      if (isNaN(parsed)) return "";
      return parsed.toLocaleString("en-PH", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
    };

    // Parse formatted string to raw number
    const parseNumber = (formatted: string): string => {
      return formatted.replace(/,/g, "");
    };

    const [displayValue, setDisplayValue] = useState(() => formatNumber(value ?? defaultValue));
    const [rawValue, setRawValue] = useState(() => parseNumber(String(value ?? defaultValue ?? "")));

    // Sync with external value changes
    useEffect(() => {
      if (value !== undefined) {
        setDisplayValue(formatNumber(value));
        setRawValue(parseNumber(String(value)));
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.target.value;

      // Allow empty input
      if (input === "") {
        setDisplayValue("");
        setRawValue("");
        onValueChange?.("");
        return;
      }

      // Remove all non-numeric characters except decimal point
      const cleaned = input.replace(/[^0-9.]/g, "");

      // Handle multiple decimal points
      const parts = cleaned.split(".");
      let normalized = parts[0];
      if (parts.length > 1) {
        normalized += "." + parts.slice(1).join("").slice(0, 2); // Max 2 decimal places
      }

      // Validate it's a proper number
      const numericValue = parseFloat(normalized);
      if (normalized !== "" && isNaN(numericValue)) {
        return;
      }

      setRawValue(normalized);

      // Format for display (only format the integer part while typing)
      if (normalized === "" || normalized === ".") {
        setDisplayValue(normalized);
      } else if (normalized.endsWith(".")) {
        // Keep the decimal point while typing
        setDisplayValue(formatNumber(normalized.slice(0, -1)) + ".");
      } else if (normalized.includes(".")) {
        // Format with decimal
        const [intPart, decPart] = normalized.split(".");
        setDisplayValue(formatNumber(intPart) + "." + decPart);
      } else {
        setDisplayValue(formatNumber(normalized));
      }

      onValueChange?.(normalized);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      // Clean up display on blur
      if (rawValue && rawValue !== ".") {
        setDisplayValue(formatNumber(rawValue));
      }
      props.onBlur?.(e);
    };

    return (
      <div className="relative">
        <Input
          ref={ref}
          type="text"
          inputMode="decimal"
          className={cn("pl-7", className)}
          value={displayValue}
          onChange={handleChange}
          onBlur={handleBlur}
          {...props}
        />
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm pointer-events-none">
          {symbol}
        </span>
        {/* Hidden input for form submission */}
        {name && <input type="hidden" name={name} value={rawValue} />}
      </div>
    );
  }
);

CurrencyInput.displayName = "CurrencyInput";
