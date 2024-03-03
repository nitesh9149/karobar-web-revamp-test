"use client";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useState, useRef, useEffect } from "react";

export const Otp = ({
  length = 4,
  inputType = "number",
  onChange,
  className,
  inputClassName,
  ...props
}) => {
  const [otp, setOtp] = useState([...Array(length).fill("")]);
  const [activeOtpIndex, setActiveOtpIndex] = useState(0);
  const inputRefs = useRef([]);

  const isInputValueValid = (value) => {
    return !isNaN(Number(value)) && value.trim().length === 1;
  };

  const handleChange = ({ target }, index) => {
    const { value } = target;
    //check input is valid
    if (!isInputValueValid(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    onChange(newOtp.join(""));
    focusInput(activeOtpIndex + 1);
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      let duplicateOtp = [...otp];
      duplicateOtp[index] = "";
      setOtp(duplicateOtp);
      onChange(duplicateOtp.join(""));
      focusInput(activeOtpIndex - 1);
    }
    // React does not trigger onChange when the same value is entered
    // again. So we need to focus the next input manually in this case.
    else if (e.key === otp[activeOtpIndex]) {
      e.preventDefault();
      focusInput(activeOtpIndex + 1);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    let nextActiveInput = activeOtpIndex;
    // Get pastedData in an array of max size (num of inputs - current position)
    const pastedData = e.clipboardData
      .getData("text/plain")
      .slice(0, length - activeOtpIndex)
      .split("");

    // Prevent pasting if the clipboard data contains non-numeric values
    if (pastedData.some((value) => isNaN(Number(value)))) {
      return;
    }

    let duplicateOtp = [...otp];
    // Paste data from focused input onwards
    for (let i = 0; i < length; ++i) {
      if (i >= activeOtpIndex && pastedData.length > 0) {
        duplicateOtp[i] = pastedData.shift() ?? "";
        nextActiveInput++;
      }
    }
    focusInput(nextActiveInput);
    setOtp(duplicateOtp);
    onChange(duplicateOtp.join(""));
  };

  const focusInput = (index) => {
    // check activeInput is greater than 0 and less than input length
    const activeInput = Math.max(Math.min(length - 1, index), 0);
    if (inputRefs.current[activeInput]) {
      inputRefs.current[activeInput]?.focus();
      inputRefs.current[activeInput]?.select();
      setActiveOtpIndex(activeInput);
    }
  };

  const handleFocus = (e, index) => {
    setActiveOtpIndex(index);
    e.target.select();
  };

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  return (
    <div
      className={cn(
        "w-full flex-wrap flex items-center justify-between",
        className
      )}
    >
      {otp.map((_, index) => {
        return (
          <Input
            key={index}
            ref={(element) => (inputRefs.current[index] = element)}
            onChange={(e) => handleChange(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onFocus={(e) => handleFocus(e, index)}
            onPaste={(e) => handlePaste(e, index)}
            className={cn(
              "size-12 text-center [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-moz-appearance]:textfield [&::selection]:bg-transparent [&::-moz-selection]:bg-transparent",
              inputClassName
            )}
            type={inputType}
            aria-label={`OTP input ${index + 1}`}
            value={otp[index]}
            autoComplete="new-password"
            {...props}
          />
        );
      })}
    </div>
  );
};
