"use client";

import { useState } from "react";

interface AuthInputProps {
  label: string;
  type?: "text" | "email" | "password";
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  error?: string;
  autoFocus?: boolean;
}

export function AuthInput({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  autoFocus,
}: AuthInputProps) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: "#A08060",
          letterSpacing: "0.02em",
        }}
      >
        {label}
      </label>

      <div style={{ position: "relative" }}>
        <input
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          style={{
            width: "100%",
            height: 48,
            padding: "0 16px",
            paddingRight: isPassword ? 48 : 16,
            borderRadius: 14,
            border: `1.5px solid ${
              error
                ? "rgba(220, 80, 60, 0.6)"
                : focused
                  ? "#C9935A"
                  : "rgba(201, 147, 90, 0.2)"
            }`,
            background: "#2C1F14",
            color: "#FAF3EC",
            fontSize: 15,
            outline: "none",
            transition: "border-color 0.2s",
            fontFamily: "inherit",
          }}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#A08060",
              fontSize: 18,
              padding: 4,
              display: "flex",
              alignItems: "center",
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{
                fontSize: 20,
                fontVariationSettings: "'FILL' 0",
              }}
            >
              {showPassword ? "visibility_off" : "visibility"}
            </span>
          </button>
        )}
      </div>

      {error && (
        <span style={{ fontSize: 12, color: "#DC503C", marginTop: 2 }}>
          {error}
        </span>
      )}
    </div>
  );
}
