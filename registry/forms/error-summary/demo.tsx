import { useState } from "react";
import { Button } from "@/registry/actions/button";
import { ErrorSummary, type FormError } from "@/registry/forms/error-summary";
import { TextField } from "@/registry/forms/text-field";
import type { Demo } from "@/registry/types";

function PayoutForm() {
  const [values, setValues] = useState({ name: "", iban: "GB82 WEST 1234 5698", email: "finance@" });
  const [submitted, setSubmitted] = useState(0);

  const errors: Record<string, string> = {};
  if (!values.name.trim()) errors["payee-name"] = "Enter the name on the bank account";
  if (values.iban.replace(/\s/g, "").length < 22) errors["payee-iban"] = "IBAN must be 22 characters (this one has 18)";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) errors["payee-email"] = "Enter an email address like finance@halden-freight.com";

  const list: FormError[] = Object.entries(errors).map(([fieldId, message]) => ({ fieldId, message }));
  const show = submitted > 0;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted((n) => n + 1);
      }}
      className="flex w-full max-w-md flex-col gap-4"
    >
      <ErrorSummary errors={show ? list : []} focusSignal={submitted} description="Fix these to add the payee:" />
      <TextField
        id="payee-name"
        label="Account holder"
        value={values.name}
        onChange={(event) => setValues({ ...values, name: event.target.value })}
        error={show ? errors["payee-name"] : undefined}
      />
      <TextField
        id="payee-iban"
        label="IBAN"
        value={values.iban}
        onChange={(event) => setValues({ ...values, iban: event.target.value })}
        error={show ? errors["payee-iban"] : undefined}
      />
      <TextField
        id="payee-email"
        type="email"
        label="Remittance email"
        value={values.email}
        onChange={(event) => setValues({ ...values, email: event.target.value })}
        error={show ? errors["payee-email"] : undefined}
      />
      <Button type="submit" className="self-start">
        Add payee
      </Button>
    </form>
  );
}

export const demos: Demo[] = [
  {
    name: "Form with summary",
    description: "Press Add payee. Focus moves to the summary; Enter on a link focuses its field. Errors clear as you fix them.",
    layout: "padded",
    render: () => <PayoutForm />,
  },
  {
    name: "Summary on its own",
    render: () => (
      <div className="w-full max-w-md">
        <ErrorSummary
          errors={[
            { fieldId: "x", message: "Choose a delivery date at least 2 working days away" },
            { fieldId: "y", message: "Enter a postcode in the format SW1A 1AA" },
          ]}
        />
      </div>
    ),
  },
];
