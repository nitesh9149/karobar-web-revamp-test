import { useEffect, useState } from "react";

function useOtpCount(defaultValue) {
  const [otpCount, setOtpCount] = useState(defaultValue);

  useEffect(() => {
    if (otpCount > 0) {
      const timerId = setInterval(() => {
        setOtpCount((prev) => prev - 1);
      }, 1000);
      return () => {
        clearInterval(timerId);
      };
    }
  }, [otpCount]);

  const resetOtpCount = (value) => {
    setOtpCount(typeof value === "number" ? value : defaultValue);
  };

  return [otpCount, resetOtpCount];
}

export { useOtpCount };
