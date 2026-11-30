import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError } from "../api/client";
import { useOrganization } from "../api/hooks";
import { LateBadge, StageBadge, StatusBadge } from "../components/Badges";
import { ConfirmDelete } from "../components/ConfirmDelete";
import { ContactForm } from "../components/ContactForm";
import { DealForm } from "../components/DealForm";
import { Icon } from "../components/Icon";
import { OrganizationForm } from "../components/OrganizationForm";
import { SidePanel } from "../components/SidePanel";
import { useToast } from "../components/Toast";
import { formatDate, money, plural } from "../lib/format";
import { NotFoundPage } from "./NotFoundPage";
import { websiteHref, websiteLabel } from "./OrganizationsPage";
import { RecordHeader } from "./RecordHeader";
import styles from "./Pages.module.css";

type Panel = "edit" | "contact" | "deal" | null;

export function OrganizationPage() {
  const id = Number(useParams().id);
  const organization = useOrganization(id);
  const navigate = useNavigate();
  const toast = useToast();
  const [panel, setPanel] = useState<Panel>(null);
  const [deleting, setDeleting] = useState(false);

  if (organization.error instanceof ApiError && organization.error.status === 404) return <NotFoundPage what="organization" />;
  if (organization.isError) return <p className="empty">Couldn't load this organization.</p>;
  if (!organization.data) return <div className="skeleton" />;
  const org = organization.data;
  const close = () => setPanel(null);

  return (
    <>
      <RecordHeader
        back={{ to: "/organizations", label: "Organizations" }}
        title={org.name}
        subtitle={org.industry ?? undefined}
        noun="organization"
        onEdit={() => setPanel("edit")}
        onDelete={() => setDeleting(true)}
      />
      <div className={styles.recordGrid}>
        <section className="panel" aria-labelledby="details-heading">
          <h2 className="panel-title" id="details-heading">
            Details
          </h2>
          <dl className={styles.details}>
            <div>
              <dt>Industry</dt>
              <dd>{org.industry ?? <span className="muted">Not set</span>}</dd>
            </div>
            <div>
              <dt>Website</dt>
              <dd>
                {org.website ? (
                  <a className="link" href={websiteHref(org.website)} target="_blank" rel="noreferrer">
                    {websiteLabel(org.website)} <Icon name="link" size={12} />
                  </a>
                ) : (
                  <span className="muted">Not set</span>
                )}
              </dd>
            </div>
            <div className={styles.figures}>
              <div>
                <dt>Open pipeline</dt>
                <dd className={styles.figure}>{money(org.open_pipeline_value)}</dd>
              </div>
              <div>
                <dt>Open deals</dt>
                <dd className={styles.figure}>{org.open_deal_count}</dd>
              </div>
            </div>
            <div>
              <dt>Notes</dt>
              <dd className={styles.notes}>{org.notes ?? <span className="muted">No notes yet.</span>}</dd>
            </div>
          </dl>
        </section>

        <div className={styles.stack}>
          <section className="panel" aria-labelledby="contacts-heading">
            <div className={styles.sectionHead}>
              <div>
                <h2 className="panel-title" id="contacts-heading">
                  Contacts
                </h2>
                <p className="panel-subtitle">{plural(org.contacts.length, "contact")}</p>
              </div>
              <button type="button" className="btn" onClick={() => setPanel("contact")}>
                <Icon name="plus" />
                Add contact
              </button>
            </div>
            {org.contacts.length === 0 ? (
              <p className="empty">No contacts at {org.name} yet.</p>
            ) : (
              <ul className={styles.linked} aria-label="Contacts">
                {org.contacts.map((c) => (
                  <li key={c.id}>
                    <Link to={`/contacts/${c.id}`} className={styles.linkedRow}>
                      <span>
                        <span className={styles.linkedName}>{c.name}</span>
                        <span className={styles.linkedSub}>{c.job_title ? ` · ${c.job_title}` : ""}</span>
                      </span>
                      <span className={styles.linkedSub}>{c.email}</span>
                      <StatusBadge status={c.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel" aria-labelledby="deals-heading">
            <div className={styles.sectionHead}>
              <div>
                <h2 className="panel-title" id="deals-heading">
                  Deals
                </h2>
                <p className="panel-subtitle">{plural(org.deals.length, "deal")}</p>
              </div>
              <button type="button" className="btn" onClick={() => setPanel("deal")}>
                <Icon name="plus" />
                Add deal
              </button>
            </div>
            {org.deals.length === 0 ? (
              <p className="empty">No deals with {org.name} yet.</p>
            ) : (
              <ul className={styles.linked} aria-label="Deals">
                {org.deals.map((d) => (
                  <li key={d.id}>
                    <Link to={`/deals/${d.id}`} className={styles.linkedRow}>
                      <span>
                        <span className={styles.linkedName}>{d.name}</span>{" "}
                        <StageBadge stage={d.stage} />
                      </span>
                      <span className="mono">{money(d.value)}</span>
                      <span className={`mono ${d.is_late ? styles.lateDate : styles.linkedSub}`}>
                        {d.is_late && <LateBadge />}
                        {d.close_date ? formatDate(d.close_date) : "No close date"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <SidePanel
        open={panel !== null}
        onOpenChange={(open) => !open && close()}
        title={panel === "edit" ? `Edit ${org.name}` : panel === "contact" ? "Add contact" : "Add deal"}
        description={panel === "edit" ? undefined : `At ${org.name}`}
      >
        {panel === "edit" && <OrganizationForm organization={org} onDone={(s) => (close(), toast(`Saved ${s.name}.`))} onCancel={close} />}
        {panel === "contact" && <ContactForm organizationId={org.id} onDone={(s) => (close(), toast(`Added ${s.name}.`))} onCancel={close} />}
        {panel === "deal" && <DealForm organizationId={org.id} onDone={(s) => (close(), toast(`Added ${s.name}.`))} onCancel={close} />}
      </SidePanel>
      <ConfirmDelete
        kind="organizations"
        id={org.id}
        name={org.name}
        open={deleting}
        onOpenChange={setDeleting}
        onDeleted={() => navigate("/organizations")}
      />
    </>
  );
}
