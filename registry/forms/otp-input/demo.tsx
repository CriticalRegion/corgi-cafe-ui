import { useState } from "react";
import { OtpField } from "@/registry/forms/otp-input";
import type { Demo } from "@/registry/types";

function VerifyDemo() {
  const [error, setError] = useState<string | undefined>();
  const [verified, setVerified] = useState(false);
  const [code, setCode] = useState("");
  return (
    <div className="flex flex-col gap-1">
      <OtpField
        label="Verification code"
        groups={[3, 3]}
        value={code}
        onChange={(next) => {
          setCode(next);
          setError(undefined);
        }}
        hint={verified ? undefined : "We sent a 6-digit code to p***@northwind.co. Try 482913."}
        error={error}
        onComplete={(value) =>
          new Promise((resolve) =>
            window.setTimeout(() => {
              if (value === "482913") setVerified(true);
              else setError("That code is not right or has expired. 2 attempts left.");
              resolve(null);
            }, 900),
          )
        }
      />
      {verified && <p className="text-sm font-medium text-success">Verified. Redirecting to your workspace.</p>}
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Verify sign-in",
    description: "Type or paste 482913 for success; any other code shows the error after a 0.9s check with a busy state.",
    render: () => <VerifyDemo />,
  },
  {
    name: "Four-digit PIN",
    render: () => <OtpField label="Card PIN" length={4} hint="Ends in 4417. Never share it." />,
  },
  {
    name: "Alphanumeric recovery code",
    render: () => <OtpField label="Recovery code" length={8} groups={[4, 4]} alphanumeric hint="Letters and numbers, from your saved list." />,
  },
  {
    name: "Error and disabled",
    render: () => (
      <div className="flex flex-col gap-6">
        <OtpField label="Verification code" defaultValue="128" error="Enter all 6 digits." />
        <OtpField label="Verification code" disabled hint="Locked for 15 minutes after too many attempts." defaultValue="482913" />
      </div>
    ),
  },
];
