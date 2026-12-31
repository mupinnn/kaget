{
  description = "KaGet development environment";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";

  outputs =
    { nixpkgs, ... }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
        "aarch64-darwin"
      ];
      forEachSystem =
        f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      devShells = forEachSystem (pkgs: {
        default = pkgs.mkShellNoCC {
          packages = [
            pkgs.nodejs_24
            pkgs.pnpm
          ];

          # Browsers come from nixpkgs, so the `playwright` version in
          # pnpm-workspace.yaml must equal pkgs.playwright-driver.version.
          PLAYWRIGHT_BROWSERS_PATH = pkgs.playwright-driver.selectBrowsers {
            withFirefox = false;
            withWebkit = false;
          };
          PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1";
          PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = "true";
          PLAYWRIGHT_NIX_VERSION = pkgs.playwright-driver.version;
        };
      });

      formatter = forEachSystem (pkgs: pkgs.nixfmt);
    };
}
