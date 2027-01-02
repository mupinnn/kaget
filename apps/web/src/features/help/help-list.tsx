import { List, ListRow } from "@kaget/ui/list-row";
import { useNavigate } from "@tanstack/react-router";
import { Page } from "../../components/page";
import { useBack } from "../../lib/back";
import { SettingValue } from "../settings/settings-group";
import { helpPages } from "./help-pages";

export function HelpList() {
  const navigate = useNavigate();
  return (
    <Page
      title="Help"
      onBack={useBack({ to: "/app/settings" })}
      settings={false}
      bottomBar={false}
      className="md:max-w-[680px]"
    >
      <p className="text-label font-normal text-muted">
        How KaGet works. You can read this offline.
      </p>
      <List>
        {helpPages.map(({ id, title }) => (
          <ListRow
            key={id}
            title={title}
            amount={<SettingValue />}
            onClick={() => navigate({ to: "/app/help/$pageId", params: { pageId: id } })}
          />
        ))}
      </List>
    </Page>
  );
}
