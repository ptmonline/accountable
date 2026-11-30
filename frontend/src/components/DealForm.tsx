import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useContacts, useCreateDeal, useOrganizations, useUpdateDeal } from "../api/hooks";
import type { Deal, DealInput } from "../api/types";
import { STAGES, USUAL_PROBABILITY, type Stage } from "../lib/stages";
import { Field, FormButtons, applyServerErrors, formStyles, invalid } from "./Form";
import { useToast } from "./Toast";

const wholeNumber = /^\d+$/;

export const dealSchema = z.object({
  name: z.string().trim().min(1, "Enter a name"),
  organization_id: z.string().min(1, "Choose an organization"),
  main_contact_id: z.string(),
  stage: z.enum(STAGES, { message: "Choose a stage" }),
  value: z
    .string()
    .trim()
    .min(1, "Enter a value")
    .regex(wholeNumber, "Enter a whole number of dollars, 0 or more"),
  probability: z
    .string()
    .trim()
    .refine((v) => wholeNumber.test(v) && Number(v) <= 100, "Enter a probability from 0 to 100"),
  close_date: z.string(),
});
type Values = z.infer<typeof dealSchema>;
const FIELDS = ["name", "organization_id", "main_contact_id", "stage", "value", "probability", "close_date"] as const;

/**
 * Adding or editing a deal. When editing, only the fields that changed are sent. The
 * probability is sent only when the user changed it, so a new stage takes its usual
 * probability unless one was typed (decision 5).
 */
function DealFormInner({
  deal,
  organizationId,
  stage = "New",
  onDone,
  onCancel,
}: {
  deal?: Deal;
  organizationId?: number;
  stage?: Stage;
  onDone: (saved: Deal) => void;
  onCancel: () => void;
}) {
  const create = useCreateDeal();
  const update = useUpdateDeal(deal?.id ?? 0);
  const { data: organizations = [] } = useOrganizations();
  const { data: contacts = [] } = useContacts();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getValues,
    control,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<Values>({
    resolver: zodResolver(dealSchema),
    defaultValues: {
      name: deal?.name ?? "",
      organization_id: String(deal?.organization_id ?? organizationId ?? ""),
      main_contact_id: String(deal?.main_contact_id ?? ""),
      stage: deal?.stage ?? stage,
      value: deal ? String(deal.value) : "",
      probability: String(deal?.probability ?? USUAL_PROBABILITY[stage]),
      close_date: deal?.close_date ?? "",
    },
  });

  const organizationValue = useWatch({ control, name: "organization_id" });
  const stageValue = useWatch({ control, name: "stage" });
  const orgContacts = contacts.filter((c) => String(c.organization_id) === organizationValue && organizationValue !== "");

  // A main contact who doesn't work at the chosen organization is cleared (decision 6).
  useEffect(() => {
    const current = getValues("main_contact_id");
    if (current && contacts.length && !orgContacts.some((c) => String(c.id) === current)) {
      setValue("main_contact_id", "", { shouldDirty: true });
    }
  }, [organizationValue, contacts.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Until the probability is typed, it follows the stage's usual probability.
  useEffect(() => {
    if (dirtyFields.probability) return;
    const keep = deal && stageValue === deal.stage;
    setValue("probability", String(keep ? deal.probability : USUAL_PROBABILITY[stageValue]), { shouldDirty: false });
  }, [stageValue]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = async (values: Values) => {
    const all: Partial<DealInput> = {
      name: values.name.trim(),
      organization_id: Number(values.organization_id),
      main_contact_id: values.main_contact_id ? Number(values.main_contact_id) : null,
      stage: values.stage,
      value: Number(values.value),
      probability: Number(values.probability),
      close_date: values.close_date || null,
    };
    const body: Partial<DealInput> = {};
    for (const key of FIELDS) {
      const include = key === "probability" ? dirtyFields.probability : !deal || dirtyFields[key];
      if (include) (body as Record<string, unknown>)[key] = all[key];
    }
    try {
      const saved = deal ? await update.mutateAsync(body) : await create.mutateAsync(body);
      onDone(saved);
    } catch (error) {
      if (!applyServerErrors(error, setError, FIELDS)) toast("Couldn't save the deal. Try again.");
    }
  };

  return (
    <form className={formStyles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <Field id="deal-name" label="Name" required error={errors.name?.message}>
        <input id="deal-name" className="input" autoFocus {...register("name")} {...invalid("deal-name", errors.name?.message)} />
      </Field>
      <Field id="deal-org" label="Organization" required error={errors.organization_id?.message}>
        <select id="deal-org" className="input" {...register("organization_id")} {...invalid("deal-org", errors.organization_id?.message)}>
          <option value="">Pick an organization</option>
          {organizations.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </Field>
      <Field
        id="deal-contact"
        label="Main contact"
        error={errors.main_contact_id?.message}
        hint={organizationValue ? undefined : "Choose the organization first."}
      >
        <select id="deal-contact" className="input" disabled={!organizationValue} {...register("main_contact_id")}>
          <option value="">No main contact</option>
          {orgContacts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <div className={formStyles.row}>
        <Field id="deal-stage" label="Stage" required error={errors.stage?.message}>
          <select id="deal-stage" className="input" {...register("stage")}>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field id="deal-close" label={stageValue === "Won" || stageValue === "Lost" ? "Close date" : "Expected close date"} error={errors.close_date?.message}>
          <input id="deal-close" type="date" className="input" {...register("close_date")} />
        </Field>
      </div>
      <div className={formStyles.row}>
        <Field id="deal-value" label="Value (US$)" required error={errors.value?.message}>
          <input
            id="deal-value"
            className="input mono"
            inputMode="numeric"
            {...register("value")}
            {...invalid("deal-value", errors.value?.message)}
          />
        </Field>
        <Field id="deal-probability" label="Probability of close (%)" required error={errors.probability?.message}>
          <input
            id="deal-probability"
            className="input mono"
            inputMode="numeric"
            {...register("probability")}
            {...invalid("deal-probability", errors.probability?.message)}
          />
        </Field>
      </div>
      <FormButtons saving={isSubmitting} label={deal ? "Save changes" : "Add deal"} onCancel={onCancel} />
    </form>
  );
}

/** Waits for the lists the pickers need, so each select starts on its saved value. */
export function DealForm(props: {
  deal?: Deal;
  organizationId?: number;
  stage?: Stage;
  onDone: (saved: Deal) => void;
  onCancel: () => void;
}) {
  const organizationsQuery = useOrganizations();
  const contactsQuery = useContacts();
  if (!organizationsQuery.data || !contactsQuery.data) return <p className="muted">Loading…</p>;
  return <DealFormInner {...props} />;
}
