import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useContacts, useCreateActivity, useDeals, useUpdateActivity } from "../api/hooks";
import type { Activity, ActivityInput, ActivityType } from "../api/types";
import { toDateTimeInput } from "../lib/format";
import { Field, FormButtons, applyServerErrors, formStyles, invalid } from "./Form";
import { useToast } from "./Toast";

export const activitySchema = z
  .object({
    type: z.enum(["note", "call", "email"], { message: "Choose a type" }),
    description: z.string().trim().min(1, "Enter a description"),
    occurred_at: z.string().min(1, "Enter when it happened"),
    follow_up_date: z.string(),
    contact_id: z.string(),
    deal_id: z.string(),
    done: z.boolean(),
  })
  .refine((v) => v.contact_id !== "" || v.deal_id !== "", {
    message: "Choose a contact or a deal",
    path: ["contact_id"],
  });
type Values = z.infer<typeof activitySchema>;
const FIELDS = ["type", "description", "occurred_at", "follow_up_date", "contact_id", "deal_id", "done"] as const;

const TYPES: { value: ActivityType; label: string }[] = [
  { value: "call", label: "Call" },
  { value: "email", label: "Email" },
  { value: "note", label: "Note" },
];

/**
 * Logging or editing an activity from a contact or a deal. The record it's logged from is
 * filled in; the other link is optional. On a deal, the deal's organization's contacts come first.
 */
function ActivityFormInner({
  activity,
  contactId,
  dealId,
  organizationId,
  onDone,
  onCancel,
}: {
  activity?: Activity;
  contactId?: number;
  dealId?: number;
  /** The deal's organization, whose contacts are suggested first. */
  organizationId?: number | null;
  onDone: (saved: Activity) => void;
  onCancel: () => void;
}) {
  const create = useCreateActivity();
  const update = useUpdateActivity();
  const { data: contacts = [] } = useContacts();
  const { data: deals = [] } = useDeals();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      type: activity?.type ?? "call",
      description: activity?.description ?? "",
      occurred_at: toDateTimeInput(activity?.occurred_at ?? new Date()),
      follow_up_date: activity?.follow_up_date ?? "",
      contact_id: String(activity ? (activity.contact_id ?? "") : (contactId ?? "")),
      deal_id: String(activity ? (activity.deal_id ?? "") : (dealId ?? "")),
      done: activity?.done ?? false,
    },
  });
  const followUp = useWatch({ control, name: "follow_up_date" });

  const atOrganization = organizationId ? contacts.filter((c) => c.organization_id === organizationId) : [];
  const others = organizationId ? contacts.filter((c) => c.organization_id !== organizationId) : contacts;
  // On a contact, their deals' organization isn't known here, so list every deal.
  const dealOptions = deals;

  const onSubmit = async (values: Values) => {
    const body: Partial<ActivityInput> = {
      type: values.type,
      description: values.description.trim(),
      occurred_at: values.occurred_at,
      follow_up_date: values.follow_up_date || null,
      contact_id: values.contact_id ? Number(values.contact_id) : null,
      deal_id: values.deal_id ? Number(values.deal_id) : null,
      done: values.follow_up_date ? values.done : false,
    };
    try {
      const saved = activity ? await update.mutateAsync({ id: activity.id, ...body }) : await create.mutateAsync(body);
      onDone(saved);
    } catch (error) {
      if (!applyServerErrors(error, setError, FIELDS)) toast("Couldn't save the activity. Try again.");
    }
  };

  return (
    <form className={formStyles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <fieldset className={formStyles.field} style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className={formStyles.label} style={{ marginBottom: 6 }}>
          Type
        </legend>
        <div style={{ display: "flex", gap: 16 }}>
          {TYPES.map((t) => (
            <label key={t.value} className={formStyles.check}>
              <input type="radio" value={t.value} {...register("type")} />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="activity-description" label="What happened" required error={errors.description?.message}>
        <textarea
          id="activity-description"
          className="input"
          rows={4}
          autoFocus
          {...register("description")}
          {...invalid("activity-description", errors.description?.message)}
        />
      </Field>
      <div className={formStyles.row}>
        <Field id="activity-when" label="When" required error={errors.occurred_at?.message}>
          <input id="activity-when" type="datetime-local" className="input" {...register("occurred_at")} />
        </Field>
        <Field id="activity-follow-up" label="Follow-up date" error={errors.follow_up_date?.message}>
          <input id="activity-follow-up" type="date" className="input" {...register("follow_up_date")} />
        </Field>
      </div>
      {activity && followUp && (
        <label className={formStyles.check}>
          <input type="checkbox" {...register("done")} />
          Follow-up done
        </label>
      )}
      <Field id="activity-contact" label="Contact" error={errors.contact_id?.message}>
        <select id="activity-contact" className="input" {...register("contact_id")} {...invalid("activity-contact", errors.contact_id?.message)}>
          <option value="">No contact</option>
          {atOrganization.length > 0 && (
            <optgroup label="At this deal's organization">
              {atOrganization.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </optgroup>
          )}
          <optgroup label={atOrganization.length ? "Everyone else" : "Contacts"}>
            {others.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.organization_name ? ` (${c.organization_name})` : ""}
              </option>
            ))}
          </optgroup>
        </select>
      </Field>
      <Field id="activity-deal" label="Deal" error={errors.deal_id?.message}>
        <select id="activity-deal" className="input" {...register("deal_id")}>
          <option value="">No deal</option>
          {dealOptions.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name} ({d.organization_name})
            </option>
          ))}
        </select>
      </Field>
      <FormButtons saving={isSubmitting} label={activity ? "Save changes" : "Log activity"} onCancel={onCancel} />
    </form>
  );
}

/** Waits for the lists the pickers need, so each select starts on its saved value. */
export function ActivityForm(props: {
  activity?: Activity;
  contactId?: number;
  dealId?: number;
  /** The deal's organization, whose contacts are suggested first. */
  organizationId?: number | null;
  onDone: (saved: Activity) => void;
  onCancel: () => void;
}) {
  const contactsQuery = useContacts();
  const dealsQuery = useDeals();
  if (!contactsQuery.data || !dealsQuery.data) return <p className="muted">Loading…</p>;
  return <ActivityFormInner {...props} />;
}
