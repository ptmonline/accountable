import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useCreateOrganization, useOrganizations, useUpdateOrganization } from "../api/hooks";
import type { Organization } from "../api/types";
import { Field, FormButtons, applyServerErrors, formStyles, invalid, orNull } from "./Form";
import { useToast } from "./Toast";

const schema = z.object({
  name: z.string().trim().min(1, "Enter a name"),
  website: z.string(),
  industry: z.string(),
  notes: z.string(),
});
type Values = z.infer<typeof schema>;
const FIELDS = ["name", "website", "industry", "notes"] as const;

function OrganizationFormInner({
  organization,
  onDone,
  onCancel,
}: {
  organization?: Organization;
  onDone: (saved: Organization) => void;
  onCancel: () => void;
}) {
  const create = useCreateOrganization();
  const update = useUpdateOrganization(organization?.id ?? 0);
  const { data: all = [] } = useOrganizations();
  const toast = useToast();
  const industries = [...new Set(all.map((o) => o.industry).filter(Boolean) as string[])].sort();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: organization?.name ?? "",
      website: organization?.website ?? "",
      industry: organization?.industry ?? "",
      notes: organization?.notes ?? "",
    },
  });

  const onSubmit = async (values: Values) => {
    const body = {
      name: values.name.trim(),
      website: orNull(values.website),
      industry: orNull(values.industry),
      notes: orNull(values.notes),
    };
    try {
      const saved = organization ? await update.mutateAsync(body) : await create.mutateAsync(body);
      onDone(saved);
    } catch (error) {
      if (!applyServerErrors(error, setError, FIELDS)) toast("Couldn't save the organization. Try again.");
    }
  };

  return (
    <form className={formStyles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <Field id="org-name" label="Name" required error={errors.name?.message}>
        <input id="org-name" className="input" autoFocus {...register("name")} {...invalid("org-name", errors.name?.message)} />
      </Field>
      <Field id="org-website" label="Website" error={errors.website?.message}>
        <input id="org-website" className="input" placeholder="https://www.example.com" {...register("website")} />
      </Field>
      <Field id="org-industry" label="Industry" hint="Type a new one or pick one you've used before.">
        <input id="org-industry" className="input" list="industry-suggestions" autoComplete="off" {...register("industry")} />
        <datalist id="industry-suggestions">
          {industries.map((i) => (
            <option key={i} value={i} />
          ))}
        </datalist>
      </Field>
      <Field id="org-notes" label="Notes">
        <textarea id="org-notes" className="input" rows={4} {...register("notes")} />
      </Field>
      <FormButtons saving={isSubmitting} label={organization ? "Save changes" : "Add organization"} onCancel={onCancel} />
    </form>
  );
}

/** Waits for the lists the pickers need, so each select starts on its saved value. */
export function OrganizationForm(props: {
  organization?: Organization;
  onDone: (saved: Organization) => void;
  onCancel: () => void;
}) {
  const organizationsQuery = useOrganizations();
  if (!organizationsQuery.data) return <p className="muted">Loading…</p>;
  return <OrganizationFormInner {...props} />;
}
