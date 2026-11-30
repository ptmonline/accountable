import type { ReactNode } from "react";
import { Link } from "react-router";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";

/** A record page's header: back link, name, key badge, and Edit and Delete. */
export function RecordHeader({
  back,
  title,
  badge,
  subtitle,
  onEdit,
  onDelete,
  noun,
}: {
  back: { to: string; label: string };
  title: string;
  badge?: ReactNode;
  subtitle?: ReactNode;
  onEdit: () => void;
  onDelete: () => void;
  noun: string;
}) {
  return (
    <PageHeader
      eyebrow={
        <Link to={back.to} className="link">
          {back.label}
        </Link>
      }
      title={title}
      badge={badge}
      subtitle={subtitle}
      actions={
        <>
          <button type="button" className="btn" onClick={onEdit}>
            <Icon name="edit" />
            Edit {noun}
          </button>
          <button type="button" className="btn btn-dark" onClick={onDelete}>
            <Icon name="trash" />
            Delete {noun}
          </button>
        </>
      }
    />
  );
}
