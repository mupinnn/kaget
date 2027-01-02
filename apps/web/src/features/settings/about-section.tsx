import { Button } from "@kaget/ui/button";
import { Dialog } from "@kaget/ui/dialog";
import { ListRow } from "@kaget/ui/list-row";
import { Notice } from "@kaget/ui/notice";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { askToInstall, useInstallWay } from "../../lib/install";
import { SettingsGroup, SettingValue } from "./settings-group";

export function AboutSection() {
  const navigate = useNavigate();
  const installWay = useInstallWay();
  const [explaining, setExplaining] = useState(false);

  return (
    <SettingsGroup title="About">
      {installWay && (
        <ListRow
          title="Install app"
          subtitle="Use it like an app, also offline"
          amount={<SettingValue />}
          onClick={() => (installWay === "prompt" ? askToInstall() : setExplaining(true))}
        />
      )}
      <ListRow
        title="Help"
        subtitle="How KaGet works"
        amount={<SettingValue />}
        onClick={() => navigate({ to: "/app/help" })}
      />
      <Dialog
        sheet
        open={explaining}
        onOpenChange={(details) => setExplaining(details.open)}
        title="Install KaGet"
      >
        <p>
          In your browser, tap <b>Share</b>, then <b>Add to Home Screen</b>.
        </p>
        <Notice>
          The installed app starts empty. Back up everything here first, then restore the backup in
          the app.
        </Notice>
        <Button variant="dark" onClick={() => setExplaining(false)}>
          Done
        </Button>
      </Dialog>
    </SettingsGroup>
  );
}
